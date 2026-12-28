import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdtemp,cp,readFile,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

// Pre-grant test domains in a temporary copy, never in the shipped extension.
const dir = await mkdtemp(join(tmpdir(),'ww-api-'))
let ctx
try {
  await cp('src',dir,{recursive:true})
  const manifest = JSON.parse(await readFile(join(dir,'manifest.json')))
  manifest.host_permissions=['https://api.openai.com/*','https://generativelanguage.googleapis.com/*','https://api.deepseek.com/*','https://example.org/*']
  await writeFile(join(dir,'manifest.json'),JSON.stringify(manifest))
  ctx = await chromium.launchPersistentContext('',{channel:'chromium',headless:true,timezoneId:'Europe/Paris',
    args:['--disable-extensions-except='+dir,'--load-extension='+dir]})
  ctx.setDefaultTimeout(5000)
  const worker=ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker')
  await worker.evaluate(()=>chrome.storage.local.set({language:'zh-CN'}))
  const settings=await ctx.newPage()
  await settings.goto(new URL('settings.html',worker.url()).href)
  const provider=settings.locator('#provider')
  await settings.waitForFunction(()=>!document.querySelector('#provider').disabled)
  assert.equal(await provider.inputValue(),'gemini')
  assert.deepEqual(await settings.evaluate(()=>['Asia/Shanghai','Asia/Urumqi','America/New_York','Europe/Paris','Asia/Tokyo'].map(zone=>suggestedProvider(zone,'zh-CN'))),
    ['deepseek','deepseek','gemini','gemini','gemini'])
  assert.deepEqual(await settings.evaluate(()=>[
    presetId({base:'https://api.deepseek.com',model:'deepseek-flash'}),
    presetId({base:'https://example.org/v1',model:'custom'}),
    presetId({base:'https://api.openai.com/v1',model:'other'})
  ]),['deepseek','custom','custom'])
  await settings.fill('#key','discard-me')
  await provider.selectOption('openai')
  assert.equal(await settings.inputValue('#key'),'')
  await settings.waitForFunction(async()=>(await chrome.storage.local.get('preferred')).preferred==='openai')
  await settings.reload()
  await settings.waitForFunction(()=>!document.querySelector('#provider').disabled)
  assert.equal(await provider.inputValue(),'openai')
  for (const [id,portal,base,model] of [
    ['openai','https://platform.openai.com/api-keys','https://api.openai.com/v1','gpt-4.1-mini'],
    ['gemini','https://aistudio.google.com/apikey','https://generativelanguage.googleapis.com/v1beta/openai','gemini-3.1-flash-lite']
  ]) {
    await provider.selectOption(id)
    assert.equal(await settings.locator('a').getAttribute('href'),portal)
    assert.equal(await settings.isVisible('#base'),false)
    await settings.evaluate(({base,model})=>{
      window.requests=[]
      window.fetch=async (url,opts)=>{
        requests.push([url,opts.headers.Authorization,opts.body])
        if(url===base+'/models/'+model) return Response.json({id:model})
        return Response.json({choices:[{message:{content:'OK'}}]})
      }
    },{base,model})
    await settings.fill('#key','fake-'+id)
    await settings.click('#save')
    await settings.getByText(/验证成功/).waitFor()
    assert.equal(await settings.evaluate(()=>requests.length),1)
    await settings.click('#test')
    await settings.getByText(/普通回答 OK/).waitFor()
    const [check,probe]=await settings.evaluate(()=>requests)
    assert.equal(check[0],base+'/models/'+model)
    assert.equal(check[1],'Bearer fake-'+id)
    assert.equal(probe[0],base+'/chat/completions')
    assert.equal(JSON.parse(probe[2]).model,model)
    assert.equal(JSON.parse(probe[2]).thinking,undefined)
    if(id==='gemini') await settings.screenshot({path:'test-results/gemini-settings.png'})
  }
  await provider.selectOption('deepseek')
  console.log('PASS regional defaults, unsaved key isolation, provider portals, reload and model checks')
  await settings.evaluate(()=>{
    window.fetch=async (url,opts)=>{
      if(url.endsWith('/chat/completions')) {
        window.probe=JSON.parse(opts.body)
        return new Response('data: {"choices":[{"delta":{"content":"OK"}}]}\r\n\r\ndata: [DONE]\r\n\r\n',{headers:{'Content-Type':'text/event-stream'}})
      }
      if(url!=='https://api.deepseek.com/models' || opts.headers.Authorization!=='Bearer test-only') return new Response('',{status:401})
      return Response.json({data:[{id:'deepseek-flash'}]})
    }
  })
  const save=async key=>{
    await settings.fill('#key',key)
    await settings.click('#save')
  }
  await save('bad')
  await settings.getByText(/密钥无效/).waitFor()
  assert.equal(await settings.evaluate(async()=>(await chrome.storage.local.get('config')).config.provider),'gemini')
  await save('test-only')
  await settings.getByText(/验证成功/).waitFor()
  assert.equal(await settings.inputValue('#key'),'')
  await settings.click('#test')
  await settings.getByText(/收到流式回答 OK/).waitFor()
  assert.deepEqual(await settings.evaluate(()=>probe.messages),[{role:'user',content:'只回复 OK'}])
  await worker.evaluate(()=>{
    globalThis.calls=[]
    globalThis.fetch=async (url,opts)=>{
      calls.push({url,body:JSON.parse(opts.body),auth:opts.headers.Authorization,redirect:opts.redirect})
      if(calls.length===1) return new Response(new ReadableStream({start(controller){
        const encode=text=>new TextEncoder().encode('data: '+JSON.stringify({choices:[{delta:{content:text}}]})+'\r\n\r\n')
        const first=encode('接口测试')
        const cut=first.findIndex(byte=>byte>127)+1
        controller.enqueue(first.slice(0,cut))
        controller.enqueue(first.slice(cut))
        globalThis.finishStream=()=>{
          controller.enqueue(encode('回答1'))
          controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'))
          controller.close()
        }
      }}),{headers:{'Content-Type':'text/event-stream'}})
      if(calls.length===3) return new Response('',{status:402})
      return Response.json({choices:[{message:{content:'接口测试回答'+calls.length}}]})
    }
  })
  const page=ctx.pages()[0]
  await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<meta charset="utf-8"><main><div data-turn="assistant">附近上下文<b>测试选文</b></div><textarea>主线草稿</textarea></main>'}))
  await page.goto('https://chatgpt.com/c/test')
  await page.locator('b').evaluate(el=>getSelection().selectAllChildren(el))
  const ui=page.locator('waitwhat-panel')
  await ui.locator('#ask').click()
  await ui.getByText('DeepSeek Flash').waitFor()
  await ui.locator('textarea').fill('保留支线草稿')
  await settings.fill('#key','unsaved-test')
  for(const code of ['en','ja','ko','es','fr','de','pt','ru','zh-TW','zh-CN']){
    await settings.click('#language')
    await settings.waitForFunction(code=>document.documentElement.lang===code,code)
    assert.equal(await settings.textContent('#brand'),'Better Interjections')
    assert.ok(await settings.evaluate(()=>document.body.scrollWidth<=document.body.offsetWidth))
    await page.waitForFunction(code=>document.querySelector('waitwhat-panel')?.lang===code,code)
    assert.equal(await settings.inputValue('#key'),'unsaved-test')
    assert.equal(await ui.locator('textarea').inputValue(),'保留支线草稿')
    assert.equal(await ui.locator('#language').count(),0)
    await settings.click('#test')
    await settings.waitForFunction(()=>!document.querySelector('#test').disabled)
    assert.equal(await settings.evaluate(()=>probe.messages[0].content),await settings.evaluate(()=>wwLang.copy.probe))
    assert.equal(await settings.evaluate(()=>probe.messages.length),1)
    assert.equal(await settings.evaluate(()=>document.body.scrollWidth<=document.documentElement.clientWidth),true)
    if(code==='en'){
      assert.equal(await ui.locator('header strong').innerText(),'Ask')
      assert.equal(await settings.innerText('#save'),'Verify and save')
    }
    if(code==='fr') await settings.screenshot({path:'test-results/language.png'})
  }
  await settings.reload()
  await settings.getByText('简体中文').waitFor()
  console.log('PASS language cycle, live update, drafts and persistence')
  assert.equal(await ui.locator('header button:visible').count(),1)
  assert.equal(await ui.locator('header #close').count(),1)
  assert.equal(await ui.getByText('API 设置').count(),0)
  assert.equal(manifest.action.default_popup,'settings.html')
  await settings.bringToFront()
  const keyLink = settings.getByRole('link',{name:/获取 DeepSeek/})
  assert.equal(await keyLink.getAttribute('href'),'https://platform.deepseek.com/api_keys')
  assert.equal(await keyLink.getAttribute('rel'),'noopener noreferrer')
  await ctx.route('https://platform.deepseek.com/**',route=>route.fulfill({body:'test'}))
  const target = ctx.waitForEvent('page')
  await keyLink.click()
  const keys = await target
  await keys.waitForURL('https://platform.deepseek.com/api_keys')
  assert.equal(await keys.evaluate(()=>window.opener),null)
  await keys.close()
  await page.bringToFront()
  assert.equal(await ui.locator('textarea').inputValue(),'保留支线草稿')
  await ui.locator('textarea').fill('')
  console.log('PASS minimal header, toolbar settings, isolated key portal and draft preservation')
  await ui.getByText('解释一下').click()
  await ui.locator('.partial').getByText('接口测试').waitFor()
  const draft=ui.locator('textarea')
  await draft.fill('预先写好的下一问')
  await draft.press('Enter')
  assert.equal(await worker.evaluate(()=>calls.length),1)
  await worker.evaluate(()=>finishStream())
  await ui.locator('.assistant').waitFor()
  assert.equal(await draft.inputValue(),'预先写好的下一问')
  await ui.getByText('接口测试回答1').waitFor()
  const ask=async q=>{
    await ui.locator('textarea').fill(q)
    await ui.locator('#send').click()
  }
  await ask('继续')
  await ui.getByText('接口测试回答2').waitFor()
  await ask('失败时保留')
  await ui.getByText(/余额不足/).waitFor()
  assert.equal(await ui.locator('textarea').inputValue(),'失败时保留')
  const calls=await worker.evaluate(()=>calls)
  assert.equal(calls[0].body.stream,true)
  assert.equal(calls[1].auth,'Bearer test-only')
  assert.equal(calls[1].redirect,'error')
  assert.equal(calls[1].url,'https://api.deepseek.com/chat/completions')
  assert.equal(calls[1].body.model,'deepseek-flash')
  assert.match(calls[1].body.messages[1].content,/附近上下文/)
  assert.equal(calls[1].body.messages.at(-2).content,'接口测试回答1')
  assert.doesNotMatch(JSON.stringify(calls),/主线草稿/)
  assert.doesNotMatch(await ui.innerText(),/test-only/)
  await provider.selectOption('custom')
  await settings.fill('#base','https://example.org/v1')
  await settings.fill('#model','custom')
  await save('another-test')
  await settings.getByText(/首次提问时验证/).waitFor()
  await ui.locator('#close').click()
  await page.locator('b').click()
  await ui.getByText('example.org').waitFor()
  await ask('新服务')
  await ui.getByText('接口测试回答4').waitFor()
  const last=await worker.evaluate(()=>calls.at(-1))
  assert.equal(last.url,'https://example.org/v1/chat/completions')
  assert.equal(last.body.messages.length,3)
  assert.equal(last.auth,'Bearer another-test')
  const update = 'theta leftarrow theta - eta nabla J(theta)'
  const variants = [0,1,2].map(n=>'$'+update.replace(/theta|leftarrow|eta|nabla/g,name=>'\\'.repeat(n)+name)+'$')
  const rich = [
    '## 参数更新', '**目标**是让损失 $x^2$ 变小。\n第 1 次预测为 \\(y_1\\) 。','',
    '$$w_{t+1}=w_t-\\eta \\frac{\\partial L}{\\partial w}$$','',
    '$$\\theta \\leftarrow \\theta - \\eta \\nabla_{\\theta} L$$','',
    '$$'+ 'x_i+'.repeat(35)+'1$$','',
    ...variants, '',
    '$theta$ 和 $\\text{theta leftarrow eta}$','',
    '$$\\begin{matrix}a&b\\\\theta&d\\end{matrix}$$','',
    '- 学习率决定步幅','- 使用 `step()`','',
    '> 先试一小步。','','| 参数 | 解释 |','| --- | --- |','| w | 当前权重 |','',
    '```js','const s = "$not_math$" // '+ 'x'.repeat(100),'```','',
    '[文档](https://example.org/) [危险](javascript:alert(1))',
    '<img src=x> ![图片](https://example.org/not-loaded)',
    '\\[a+b\\] 和 $\\unknowncommand{x}$'
  ].join('\n')
  await worker.evaluate(text=>{
    globalThis.fetch=async ()=>Response.json({choices:[{message:{content:text}}]})
  },rich)
  await ask('**按原样显示**')
  const formatted=ui.locator('.assistant').last()
  await formatted.locator('table').waitFor()
  for (const selector of ['h2','strong','pre code','blockquote','mfrac','msup','msub']) {
    assert.ok(await formatted.locator(selector).count(),selector)
  }
  assert.equal(await formatted.locator('math').count(),12)
  assert.equal(await formatted.locator('img,script,pre math').count(),0)
  assert.equal(await formatted.locator('a').count(),1)
  assert.equal(await formatted.locator('a').getAttribute('rel'),'noopener noreferrer')
  assert.match(await formatted.innerText(),/unknowncommand/)
  assert.equal(await ui.locator('.user').last().innerText(),'**按原样显示**')
  await ui.locator('#close').click()
  await page.setViewportSize({width:340,height:650})
  await page.evaluate(()=>document.documentElement.classList.add('dark'))
  await page.locator('b').click()
  await formatted.locator('table').waitFor()
  assert.ok(await formatted.locator('pre').evaluate(el=>el.scrollWidth>el.clientWidth))
  assert.ok(await ui.locator('#log').evaluate(el=>el.scrollWidth<=el.clientWidth))
  assert.ok(await formatted.locator('table').evaluate(el=>getComputedStyle(el).color === getComputedStyle(el.closest('.assistant')).color))
  assert.ok(await formatted.evaluate(el=>Math.abs(el.getBoundingClientRect().top-el.parentElement.getBoundingClientRect().top)<2))
  const formulas = formatted.locator('.katex')
  assert.equal(await formulas.count(),12)
  // Exclude the raw TeX annotation. Test the actual visible MathML symbols.
  const visibleMath = await formulas.locator('semantics > :first-child').allTextContents()
  assert.deepEqual(visibleMath.slice(5,8),Array(3).fill('θ←θ−η∇J(θ)'))
  assert.equal(visibleMath[8],'theta')
  assert.match(visibleMath[9].replaceAll('\u00a0',' '),/theta leftarrow eta/)
  assert.equal(await formulas.nth(10).locator('mtr').count(),2)
  assert.ok(await formulas.evaluateAll(nodes=>nodes.every(el=>
    getComputedStyle(el).overflowY === 'hidden' && el.scrollHeight === el.clientHeight
  )), 'inline and display math fit vertically')
  assert.ok(await formulas.nth(3).evaluate(el=>el.scrollWidth === el.clientWidth))
  assert.ok(await formulas.nth(4).evaluate(el=>{
    el.scrollLeft = 100
    const moved = el.scrollLeft > 0
    el.scrollLeft = 0
    return moved
  }), 'wide math scrolls horizontally')
  await ui.locator('section.dark').screenshot({path:'test-results/rich.png'})
  console.log('PASS Markdown, math, literal code, links, isolated scrolling and reopen')
  await worker.evaluate(()=>{
    globalThis.fetch=async ()=>new Response(new ReadableStream({start(controller){
      const send=text=>controller.enqueue(new TextEncoder().encode(
        'data: '+JSON.stringify({choices:[{delta:{content:text}}]})+'\n\n'))
      send('这句话的核心是区分**“算梯度”和“用梯度更新参数”*')
      send('*这两件事：\n\n- **反向传播（Backpropagation）**：算梯度\n- 用**「梯度下降」**更新参数\n\n')
      globalThis.appendBlock=()=>send('\n\n补充内容')
      send('按 $\\\\the')
      send('ta \\\\leftarrow \\\\theta - \\\\eta \\\\nabla J(\\\\theta)$ 更新参数')
      globalThis.finishStream=()=>{
        controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'))
        controller.close()
      }
    }}),{headers:{'Content-Type':'text/event-stream'}})
  })
  await ask('流式公式')
  const symbols = 'semantics > :first-child'
  assert.equal(await ui.locator('.partial').locator(symbols).textContent(),'θ←θ−η∇J(θ)')
  const bold = ['“算梯度”和“用梯度更新参数”','反向传播（Backpropagation）','「梯度下降」']
  assert.deepEqual(await ui.locator('.partial strong').allTextContents(),bold)
  const firstBlock = await ui.locator('.partial p').first().elementHandle()
  await worker.evaluate(()=>appendBlock())
  await ui.getByText('补充内容').waitFor()
  assert.ok(await firstBlock.evaluate(el=>el.isConnected))
  await worker.evaluate(()=>finishStream())
  await ui.locator('.partial').waitFor({state:'detached'})
  assert.equal(await formatted.locator(symbols).textContent(),'θ←θ−η∇J(θ)')
  assert.ok(await firstBlock.evaluate(el=>el.isConnected))
  assert.deepEqual(await formatted.locator('strong').allTextContents(),bold)
  assert.equal(await formatted.locator('p').first().textContent(),'这句话的核心是区分“算梯度”和“用梯度更新参数”这两件事：')
  await ui.locator('section.dark').screenshot({path:'test-results/strong.png'})
  await worker.evaluate(()=>{
    const content = [
      '~~~math','\\frac{1}{2}','~~~','公式 $ x^2$ 和 $y_1 $',
      '这是**重点**（注），**仍然加粗**文字。',
      '看**（括号）**和**《书名》**这两处。',
      '行内 `区分**“原样”**这两件事`',
      '~~~','区分**“代码”**这两件事','~~~',
      '保留\\*\\*“转义”\\*\\*文字','未配对**“保留”'
    ].join('\n')
    globalThis.fetch=async ()=>Response.json({choices:[{message:{content}}]})
  })
  await ask('标点和代码')
  await formatted.locator('pre').waitFor()
  assert.equal(await formatted.locator('mfrac,msup,msub').count(),3)
  assert.deepEqual(await formatted.locator('strong').allTextContents(),['重点','仍然加粗','（括号）','《书名》'])
  assert.match(await formatted.innerText(),/区分\*\*“原样”\*\*这两件事/)
  assert.match(await formatted.innerText(),/区分\*\*“代码”\*\*这两件事/)
  assert.match(await formatted.innerText(),/保留\*\*“转义”\*\*文字/)
  assert.match(await formatted.innerText(),/未配对\*\*“保留”/)
  console.log('PASS Chinese quoted emphasis across stream chunks')
  console.log('PASS streamed math commands, variable names and matrix rows')
  await worker.evaluate(()=>{
    const body = [
      '区分**"计算"**和**「更新」**，公式 $ x^2 + y^2 $，价格 $ 5 和 $ 10。',
      '~~~','long'.repeat(80),'~~~',
      '长段落。'.repeat(35),'理解**损失函数**的含义。','后续内容。'.repeat(80)
    ].join('\n\n')
    globalThis.fetch=async ()=>Response.json({choices:[{message:{content:body}}]})
  })
  const log=ui.locator('#log')
  const saved=[]
  for(let i=0;i<2;i++) {
    await ask('长回答'+i)
    const target=formatted.locator('strong').last()
    await formatted.getByText('损失函数',{exact:true}).waitFor()
    assert.equal(await formatted.locator('strong').first().textContent(),'"计算"')
    assert.equal(await formatted.locator('msup').count(),2)
    assert.match(await formatted.innerText(),/\$ 5 和 \$ 10/)
    await formatted.locator('pre').evaluate(el=>el.scrollLeft=90)
    await target.evaluate(el=>el.scrollIntoView({block:'center'}))
    const scroll=await log.evaluate(el=>el.scrollTop)
    assert.ok(scroll>50)
    saved.push(scroll)
    const r=await target.boundingBox()
    await page.mouse.move(r.x+1,r.y+7)
    await page.mouse.down()
    await page.mouse.move(r.x+r.width-1,r.y+7,{steps:7})
    await page.mouse.up()
    await ui.locator('#ask').click()
    await ui.getByText('解释一下').waitFor()
  }
  await ui.locator('textarea').fill('暂存的问题')
  for(const scroll of saved.reverse()){
    await ui.locator('#back').click()
    assert.equal(await log.evaluate(el=>el.scrollTop),scroll)
    assert.equal(await formatted.locator('pre').evaluate(el=>el.scrollLeft),90)
  }
  console.log('PASS nested vertical and horizontal scroll restoration, spaced math and quotes')
  await worker.evaluate(()=>{
    globalThis.started=0
    globalThis.aborted=0
    globalThis.fetch=async (url,{signal})=>new Response(new ReadableStream({start(controller){
      signal.addEventListener('abort',()=>{
        aborted++
        controller.error(signal.reason)
      })
      if (++started===1) controller.enqueue(new TextEncoder().encode(
        'data: {"choices":[{"delta":{"content":"**保留片段**"}}]}\n\n'))
    }}),{headers:{'Content-Type':'text/event-stream'}})
  })
  await ask('生成一半停止')
  const stop=ui.getByRole('button',{name:'停止生成'})
  await ui.locator('.partial strong').waitFor()
  await ui.locator('section').screenshot({path:'test-results/stop.png'})
  await draft.fill('停止后继续')
  await stop.click()
  assert.equal(await draft.inputValue(),'停止后继续')
  await formatted.getByText('保留片段').waitFor()
  await ask('首字之前停止')
  await worker.evaluate(async()=>{
    for (let i=0; started<2 && i<200; i++) await new Promise(resolve=>setTimeout(resolve,10))
    if (started<2) throw Error("Second stream never started")
  })
  await stop.click()
  await ui.getByText('已停止生成').waitFor()
  assert.equal(await ui.locator('textarea').inputValue(),'首字之前停止')
  await ui.getByRole('button',{name:'发送追问'}).waitFor()
  assert.deepEqual(await worker.evaluate(()=>[started,aborted]),[2,2])
  console.log('PASS stop before and after first token, both worker requests aborted')

  await worker.evaluate(()=>{
    globalThis.fetch=async ()=>new Response(new ReadableStream({start(controller){
      controller.enqueue(new TextEncoder().encode('data: {"choices":[{"delta":{"content":"半截"}}]}\n\n'))
      globalThis.cutStream=()=>controller.close()
    }}),{headers:{'Content-Type':'text/event-stream'}})
  })
  await ask('中断后保留')
  await ui.locator('.partial').getByText('半截').waitFor()
  await draft.fill('断流时写到一半')
  await worker.evaluate(()=>cutStream())
  await ui.getByText(/回答中断/).waitFor()
  assert.equal(await formatted.innerText(),'半截')
  assert.equal(await ui.locator('.user').last().innerText(),'中断后保留')
  assert.equal(await draft.inputValue(),'断流时写到一半')
  await ui.locator('#close').click()
  await page.locator('b').click()
  await formatted.getByText('半截').waitFor()
  assert.equal(await draft.inputValue(),'断流时写到一半')
  assert.equal(await ui.locator('.partial').count(),0)
  console.log('PASS streaming, UTF-8 split, JSON fallback and interruption')
  const sites=[
    ['chatgpt.com/c/one','<div data-message-author-role="assistant">TEXT</div>','<div data-message-author-role="user">USER</div>'],
    ['www.qianwen.com/chat/one','<div class="qk-markdown">TEXT</div>','<div class="question-content">USER</div>'],
    ['chat.qwen.ai/c/one','<div class="qwen-markdown">TEXT</div>','<div class="qwen-chat-message-user">USER</div>'],
    ['yuanbao.tencent.com/chat/one','<div class="hyc-common-markdown">TEXT</div>','<div class="agent-chat__bubble--human">USER</div>'],
    ['grok.com/c/one','<div class="response-content-markdown">TEXT</div>','<div data-testid="user-message">USER</div>'],
    ['chatglm.cn/main/alltoolsdetail/one','<div class="markdown-body">TEXT</div>','<div class="chat-user">USER</div>'],
    ['www.perplexity.ai/search/one','<div class="prose text-pretty">TEXT</div>','<div data-testid="query">USER</div>'],
    ['chat.deepseek.com/a/chat/s/one','<div class="ds-markdown">TEXT</div>','<div class="ds-message--user">USER</div>'],
    ['www.doubao.com/chat/one','<div data-testid="receive_message"><div data-testid="message_text_content">TEXT</div></div>','<div data-testid="send_message">USER</div>'],
    ['www.kimi.com/chat/one','<div class="segment-assistant"><div class="segment-content">TEXT</div></div>','<div class="segment-user">USER</div>'],
    ['gemini.google.com/app/one','<model-response><message-content>TEXT</message-content></model-response>','<user-query>USER</user-query>'],
    ['claude.ai/chat/one','<div class="font-claude-response">TEXT</div>','<div data-testid="user-message">USER</div>']
  ]
  await settings.click('#language')
  await settings.getByText('English',{exact:true}).waitFor()
  await settings.reload()
  await settings.getByText('English',{exact:true}).waitFor()
  const platform=await ctx.newPage()
  await worker.evaluate(()=>{
    globalThis.siteCalls=[]
    globalThis.fetch=async (url,opts)=>{
      siteCalls.push(JSON.parse(opts.body))
      return Response.json({choices:[{message:{content:'跨平台回答'}}]})
    }
  })
  const popup=platform.locator('waitwhat-panel')
  for(const [path,reply,user] of sites){
    const body='<meta charset="utf-8"><body data-theme="dark"><main>'+
      user.replace('USER',reply.replace('TEXT','<i>用户文字</i>'))+
      reply.replace('TEXT','附近上下文<b>gradient descent</b><button aria-label="Explain this">Explain</button>')+
      '<div contenteditable="true">私密草稿</div></main>'
    await platform.route('**/*',route=>route.fulfill({contentType:'text/html',body}),{times:1})
    await platform.goto('https://'+path)
    const selectText=selector=>platform.locator(selector).evaluate(el=>getSelection().selectAllChildren(el))
    for(const selector of ['i','[contenteditable]']){
      await selectText(selector)
      await platform.waitForTimeout(130)
      assert.equal(await popup.count(),0,path)
    }
    const word=platform.locator('b')
    const bounds=await word.boundingBox()
    await platform.locator('button[aria-label="Explain this"]').evaluate((button,rect)=>{
      button.style.cssText='position:fixed!important;z-index:2147483647!important;left:'+Math.max(8,rect.x+rect.width/2-48)+'px;top:'+(rect.y+rect.height+9)+'px;width:96px;height:34px'
    },bounds)
    await platform.mouse.move(bounds.x+1,bounds.y+bounds.height/2)
    await platform.mouse.down()
    await platform.mouse.move(bounds.x+bounds.width-1,bounds.y+bounds.height/2,{steps:8})
    await platform.mouse.up()
    await popup.locator('#ask').waitFor({state:'visible'})
    const askBounds=await popup.locator('#ask').boundingBox()
    const nativeBounds=await platform.locator('button[aria-label="Explain this"]').boundingBox()
    const verticalGap=askBounds.bottom<=bounds.y ? bounds.y-askBounds.bottom :
      askBounds.y>=bounds.y+bounds.height ? askBounds.y-bounds.y-bounds.height : 0
    assert.ok(verticalGap<60,path+' entry should sit next to the selection')
    const distance=Math.hypot(askBounds.x+askBounds.width/2-(bounds.x+bounds.width/2),
      askBounds.y+askBounds.height/2-(bounds.y+bounds.height/2))
    if(path.startsWith('www.kimi.com/')) assert.ok(distance<200,'Kimi entry should stay near selection')
    assert.ok(askBounds.x+askBounds.width<=nativeBounds.x || nativeBounds.x+nativeBounds.width<=askBounds.x ||
      askBounds.y+askBounds.height<=nativeBounds.y || nativeBounds.y+nativeBounds.height<=askBounds.y,
      path+' ask overlaps native action '+JSON.stringify({askBounds,nativeBounds,bounds}))
    await popup.locator('#ask').click()
    await popup.locator('section.dark').waitFor()
    await popup.getByText('example.org').waitFor()
    await popup.getByText('Explain this').click()
    await popup.getByText('跨平台回答').waitFor()
    const sent=await worker.evaluate(()=>siteCalls.at(-1))
    assert.match(sent.messages[0].content,/English/)
    assert.equal(sent.messages.at(-1).content,'Explain this')
    assert.match(sent.messages[1].content,/附近上下文/)
    assert.doesNotMatch(JSON.stringify(sent),/用户文字|私密草稿/)
    assert.equal(sent.messages.length,3)
    await popup.locator('#close').click()
    const deepseek=path.startsWith('chat.deepseek.com/')
    if(deepseek) {
      await platform.locator('main').evaluate(el=>el.addEventListener('click',e=>{
        e.preventDefault()
        e.stopPropagation()
      }))
    }
    await platform.locator('b').click()
    await popup.getByText('跨平台回答').waitFor()
    {
      const word=platform.locator('b')
      await word.dblclick()
      await platform.waitForTimeout(370)
      assert.ok(await platform.evaluate(()=>!getSelection().isCollapsed))
      assert.ok(await popup.locator('section').isVisible())
      await word.click()
      await popup.waitFor({state:'detached'})
      await word.click()
      await popup.getByText('跨平台回答').waitFor()
    }
    await platform.evaluate(()=>history.pushState({},'','/chat/two'))
    await popup.waitFor({state:'detached'})
    assert.equal(await platform.locator('[contenteditable]').textContent(),'私密草稿')
    console.log('PASS fixture',path)
  }
  assert.equal(await worker.evaluate(()=>siteCalls.length),sites.length)
  for (const [path] of sites) {
    await platform.route('**/*',route=>route.fulfill({contentType:'text/html',body:`
      <meta charset="utf-8"><body data-theme="dark"><main>
        <section data-author="user">my message</section>
        <section data-testid="assistant-turn"><div>Answer with <b>semantic fallback</b></div>
          <button aria-label="Explain this">Explain</button>
        </section>
      </main>`}),{times:1})
    await platform.goto('https://'+path)
    const word=platform.locator('b')
    const bounds=await word.boundingBox()
    await platform.mouse.move(bounds.x+1,bounds.y+bounds.height/2)
    await platform.mouse.down()
    await platform.mouse.move(bounds.x+bounds.width-1,bounds.y+bounds.height/2,{steps:6})
    await platform.mouse.up()
    await popup.locator('#ask').waitFor({state:'visible'})
    await popup.locator('#ask').click()
    await popup.locator('section.dark').waitFor()
    await popup.locator('#close').click()
  }
  console.log('PASS semantic assistant fallback on all supported hosts')
  await platform.close()
  await worker.evaluate(()=>chrome.storage.local.set({language:'zh-CN'}))
  await settings.reload()
  await settings.getByText('简体中文').waitFor()
  await settings.click('#remove')
  await settings.getByText('已移除密钥。').waitFor()
  assert.deepEqual(await settings.evaluate(()=>chrome.storage.local.get()),{language:'zh-CN',preferred:'custom'})
  await ui.locator('#close').click()
  await page.locator('b').click()
  await ui.getByText('模拟回答',{exact:true}).waitFor()
  await ask('不联网')
  await ui.getByText(/当前没有连接 AI/).waitFor()
  assert.equal(await worker.evaluate(()=>calls.length),4)
  await page.reload()
  await page.locator('b').click()
  assert.equal(await ui.count(),0)
  assert.equal(await page.evaluate(()=>CSS.highlights.has('waitwhat-branch')),false)
  console.log('PASS reload clears branches and marks')
  console.log('PASS settings, validation, multi-turn, failures, provider isolation, remove and mock fallback')
} finally {
  await ctx?.close()
  await rm(dir,{recursive:true,force:true})
}

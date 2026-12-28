import {chromium} from 'playwright'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const dir = resolve('src')
const context = await chromium.launchPersistentContext('', {
  channel:'chromium', headless:!process.env.SHOW,
  args:['--disable-extensions-except='+dir, '--load-extension='+dir]
})
const page = context.pages()[0]
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.setDefaultTimeout(3500)
const panel = page.locator('waitwhat-panel')
const select = async selector => {
  const rect = await page.locator(selector).boundingBox()
  await page.mouse.move(rect.x+1,rect.y+8)
  await page.mouse.down()
  await page.mouse.move(rect.x+rect.width-1,rect.y+8,{steps:8})
  await page.mouse.up()
}
try {
  const worker=context.serviceWorkers()[0] || await context.waitForEvent('serviceworker')
  await worker.evaluate(()=>chrome.storage.local.set({language:'zh-CN'}))
  await page.route('**/*', route => route.fulfill({contentType:'text/html',body:`
    <!doctype html><html lang="zh"><meta charset="utf-8"><style>body{font:18px/2 system-ui;margin:0 auto;width:80%}
    main{height:100vh;overflow:auto}article{padding:1000px 0}</style>
    <main><article><div data-message-author-role="user"><span>自己的问题</span></div>
    <div data-message-author-role="assistant">物价普遍上涨称为<b>通货膨胀</b>。</div>
    <textarea>未发送的草稿</textarea></article></main></html>`}))
  await page.goto('https://chatgpt.com/c/test')
  await page.locator('main').evaluate(el=>el.scrollTop=830)
  await select('span')
  await page.waitForTimeout(180)
  assert.equal(await panel.count(),0)
  const open = async () => {
    await select('b')
    await panel.locator('#ask').click()
    assert.equal(await panel.locator('blockquote').innerText(),'通货膨胀')
  }
  const input = panel.locator('textarea')
  await open()
  await input.fill('什么意思？')
  await input.press('Enter')
  await panel.locator('.assistant').waitFor()
  assert.match(await panel.locator('.assistant').innerText(),/价格普遍上涨/)
  await input.fill('举例')
  await panel.locator('#send').click()
  await panel.locator('.assistant').nth(1).waitFor()
  assert.match(await panel.locator('.assistant').last().innerText(),/日用品/)
  await panel.locator('#close').click()
  assert.equal(await panel.count(),0)
  assert.equal(await page.locator('main').evaluate(el=>el.scrollTop),830)
  assert.equal(await page.locator('main textarea').inputValue(),'未发送的草稿')
  console.log('PASS selection, context, follow-up, close, scroll and draft')
  await page.locator('b').click()
  await input.fill('父层草稿')
  const marked = page.locator('b')
  await marked.click()
  await panel.waitFor({state:'detached'})
  await page.evaluate(()=>{
    document.addEventListener('copy',e=>{
      window.copied = e.defaultPrevented ? null : getSelection().toString()
      e.preventDefault() // Leave the system clipboard untouched.
    })
  })
  for (const opened of [false,true]) {
    if (opened) {
      await marked.click()
      assert.equal(await input.inputValue(),'父层草稿')
    }
    for (const gesture of [()=>select('b'),()=>marked.dblclick()]) {
      await gesture()
      await page.waitForTimeout(370)
      const selected = await page.evaluate(()=>getSelection().toString())
      assert.ok(selected.trim())
      assert.equal(await panel.locator('section').isVisible(),opened)
      await page.evaluate(()=>window.copied=null)
      await page.keyboard.press('ControlOrMeta+c')
      assert.equal(await page.evaluate(()=>window.copied),selected)
    }
  }
  assert.equal(await page.locator('main').evaluate(el=>el.scrollTop),830)
  console.log('PASS mark toggle, drag, double click and native copy event')
  for (let depth=0; depth<2; depth++) {
    await panel.locator('.assistant strong').waitFor()
    await select('waitwhat-panel .assistant strong')
    await panel.locator('#ask').click()
    await panel.locator('#back').waitFor()
    assert.equal(await input.inputValue(),'')
    await panel.getByText('解释一下').click()
    await panel.locator('.assistant').waitFor()
  }
  await marked.click()
  await panel.waitFor({state:'detached'})
  await marked.click()
  await panel.locator('#back').click()
  assert.equal(await panel.locator('.assistant').count(),1)
  await panel.locator('#back').click()
  assert.equal(await input.inputValue(),'父层草稿')
  const replyLink = panel.locator('.assistant strong')
  const markCount = ()=>page.evaluate(()=>CSS.highlights.get('waitwhat-reply')?.size || 0)
  assert.equal(await markCount(),1)
  await panel.locator('section').screenshot({path:'test-results/reply.png'})
  await replyLink.dblclick()
  await page.waitForTimeout(360)
  assert.equal(await input.inputValue(),'父层草稿')
  await replyLink.click()
  await panel.locator('#back').waitFor()
  assert.equal(await markCount(),1)
  await replyLink.click()
  await page.waitForFunction(()=>!CSS.highlights.has('waitwhat-reply'))
  assert.equal(await panel.locator('.assistant').count(),1)
  await panel.locator('#back').click()
  await panel.locator('#back').click()
  assert.equal(await input.inputValue(),'父层草稿')
  await panel.locator('#close').click()
  assert.equal(await markCount(),0)
  console.log('PASS nested selection, two levels and return')
  await page.setViewportSize({width:360,height:580})
  await page.evaluate(()=>document.documentElement.classList.add('dark'))
  await open()
  await input.fill('保留草稿')
  await input.press('Escape')
  await page.locator('b').click()
  assert.equal(await input.inputValue(),'保留草稿')
  assert.equal(await panel.locator('p').count(),4)
  await input.press('Enter')
  await input.press('Escape')
  await open()
  await input.fill('<img src=x>')
  await input.press('Shift+Enter')
  assert.equal(await panel.locator('p').count(),6)
  await input.press('Enter')
  await panel.locator('.assistant').nth(3).waitFor()
  assert.equal(await panel.locator('img').count(),0)
  const box = await panel.locator('section.dark').boundingBox()
  const word = await page.locator("b").boundingBox()
  assert.ok(box.y >= word.y + word.height || box.y + box.height <= word.y)
  assert.ok(box.x>=0 && box.x+box.width<=360 && box.y>=0 && box.y+box.height<=580)
  await page.evaluate(()=>history.pushState({},'', '/c/other'))
  await panel.waitFor({state:'detached'})
  // Some signed-in layouts only expose speaker headings.
  await page.locator('article').evaluate(el => {
    el.innerHTML = '<h5>你说：</h5><div><span>通货膨胀</span></div>' +
      '<h6>ChatGPT 说：</h6><div><p><b>通货膨胀</b>（Inflation）</p></div>'
    el.querySelectorAll('h5,h6,p').forEach(e => e.style.margin = '0')
    el.parentElement.scrollTop = 950
  })
  await select('span')
  await page.waitForTimeout(180)
  assert.equal(await panel.count(),0)
  await open()
  await panel.locator('#close').click()
  console.log('PASS heading-only assistant and user turns')
  await page.locator('article').evaluate(el => {
    el.innerHTML = '<div><h4>你说：</h4></div><p><span>自己的问题</span></p>' +
      '<div><h4>ChatGPT 说：</h4></div><div></div><div><p><b>通货膨胀</b>（Inflation）</p></div>'
    el.querySelectorAll('h4,p').forEach(e => e.style.margin = '0')
  })
  await select('span')
  await page.waitForTimeout(350)
  assert.equal(await panel.count(),0)
  await open()
  await panel.locator('#close').click()
  await page.locator('article').evaluate(el => {
    el.innerHTML = '<p><b>通货膨胀</b>（Inflation）</p>'
  })
  await select('b')
  await panel.locator('#ask').waitFor()
  await page.evaluate(()=> {
    const ask = document.createElement('button')
    ask.textContent = '询问 ChatGPT'
    ask.style.cssText='position:fixed;top:10px'
    document.body.append(ask)
  })
  await page.locator('main').evaluate(el => el.scrollTop += 2)
  await page.waitForTimeout(150)
  await panel.locator('#ask').click()
  assert.equal(await panel.locator('blockquote').innerText(),'通货膨胀')
  await panel.locator('#close').click()
  for (const outer of ['<div contenteditable="true">', '<nav>', '<div data-user-message-bubble>']) {
    await page.locator('article').evaluate((el, tag) => {
      el.innerHTML = tag + '<b>通货膨胀</b>'
    }, outer)
    await select('b')
    await page.waitForTimeout(160)
    assert.equal(await panel.count(),0)
  }
  console.log('PASS wrapped headings, plain prose, scroll, native menu and excluded areas')
  await page.setViewportSize({width:1550,height:800})
  await page.locator('article').evaluate(el=>{
    el.innerHTML='<p style="width:630px;margin:auto"><b>通货膨胀</b>和<i>购买力</i></p>'
    const rect=el.querySelector('b').getBoundingClientRect()
    const native=document.querySelector('body > button')
    native.style.cssText='position:fixed;top:'+(rect.bottom+9)+'px;left:'+(rect.left+rect.width/2-48)+'px;width:96px;height:34px'
  })
  await select('b')
  const entry=await panel.locator('#ask').boundingBox()
  const native=await page.locator('body > button').boundingBox()
  assert.ok(entry.x >= native.x+native.width || entry.x+entry.width <= native.x || entry.y >= native.y+native.height || entry.y+entry.height <= native.y)
  await panel.locator('#ask').click()
  const side=await panel.locator('section').boundingBox()
  const prose=await page.locator('article p').boundingBox()
  assert.ok(side.x > prose.x+prose.width && side.x+side.width<=1550)
  await page.setViewportSize({width:1280,height:800})
  await page.waitForTimeout(120)
  const compact = await panel.locator('section').boundingBox()
  assert.ok(compact.x >= 955 && compact.width >= 280 && compact.x + compact.width <= 1280)
  const handle = panel.locator('header')
  const dragTo = async (x,y) => {
    const h = await handle.boundingBox()
    await page.mouse.move(h.x+20,h.y+12)
    await page.mouse.down()
    await page.mouse.move(x,y,{steps:6})
    await page.mouse.up()
  }
  await dragTo(390,310)
  const moved = await panel.locator('section').boundingBox()
  assert.ok(Math.abs(moved.x-357)<2 && Math.abs(moved.y-285)<2)
  assert.equal(await input.evaluate(el=>el.getRootNode().activeElement===el),true)
  await panel.getByText('举个例子').click()
  await panel.locator('#close').click()
  await select('i')
  await panel.locator('#ask').click()
  await panel.getByText('解释一下').click()
  await panel.locator('.assistant').waitFor()
  assert.match(await panel.locator('.assistant').innerText(),/购买力/)
  await panel.locator('#close').click()
  await page.locator('b').click()
  assert.match(await panel.locator('.assistant').innerText(),/日用品/)
  const reopened = await panel.locator('section').boundingBox()
  assert.equal(reopened.x,moved.x)
  assert.equal(reopened.y,moved.y)
  await dragTo(1278,797)
  const edge = await panel.locator('section').boundingBox()
  assert.ok(edge.x+edge.width<=1270 && edge.y+edge.height<=790)
  await page.setViewportSize({width:360,height:550})
  await page.waitForTimeout(120)
  const small = await panel.locator('section').boundingBox()
  assert.ok(small.x+small.width<=350 && small.y+small.height<=540)
  await page.setViewportSize({width:1280,height:800})
  await page.waitForTimeout(120)
  await handle.dblclick()
  const restored = await panel.locator('section').boundingBox()
  assert.ok(restored.y<200 && restored.x>=955)
  console.log('PASS title drag, focus, position restore, bounds, resize and double click')
  await panel.locator('#close').click()
  await page.evaluate(()=>history.pushState({},'', '/c/third'))
  await page.locator('b').click()
  await page.waitForTimeout(370)
  assert.equal(await panel.count(),0)
  console.log('PASS native menu, wide layout, shortcuts, isolated branches and route cleanup')
  assert.deepEqual(errors,[])
  console.log('PASS narrow dark view, draft, reopen, plain text, navigation')
} finally { await context.close() }

// Opt-in only. Sends one public example prompt in a fresh anonymous session.
import {chromium} from 'playwright'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
if (process.env.LIVE !== '1') throw Error('Set LIVE=1 to send the sample prompt')
const dir = resolve('src')
const ctx = await chromium.launchPersistentContext('',{channel:'chromium',headless:false,
  args:['--disable-extensions-except='+dir,'--load-extension='+dir]})
const page=ctx.pages()[0]
try {
  await page.goto('https://chatgpt.com/',{waitUntil:'domcontentloaded'})
  await page.waitForTimeout(4000)
  const composer=page.locator('[contenteditable=true]:visible,textarea:visible').first()
  await composer.fill('请用五段中文解释联邦学习和梯度下降。')
  await composer.press('Enter')
  const answer=page.locator('[data-message-role="assistant"],[data-message-author-role="assistant"]').last()
  await answer.waitFor()
  await page.waitForFunction(()=>document.querySelector('[data-message-complete][data-message-role=assistant]') || document.querySelector('[data-testid=copy-turn-action-button]'),null,{timeout:45000})
  await page.waitForTimeout(900)
  const rect=await answer.evaluate(el=>{
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
    const matches=[]
    while(w.nextNode()){
      const node=w.currentNode, i=node.data.indexOf('梯度下降')
      if(i<0) continue
      const r=new Range()
      r.setStart(node,i)
      r.setEnd(node,i+4)
      if(r.getClientRects().length===1) matches.push(r)
    }
    const r=matches[Math.floor(matches.length/2)]
    r.startContainer.parentElement.scrollIntoView({block:'center',behavior:'instant'})
    return r.getBoundingClientRect().toJSON()
  })
  await page.waitForTimeout(500)
  const y=()=>answer.evaluate(e=>e.getBoundingClientRect().top)
  const before=await y()
  const original=await answer.innerText()
  await page.mouse.move(rect.left+1,rect.top+8)
  await page.mouse.down()
  await page.mouse.move(rect.right-1,rect.top+8,{steps:12})
  await page.mouse.up()
  await page.waitForTimeout(450)
  console.log('selected',await page.evaluate(()=>getSelection().toString()))
  const host=page.locator('waitwhat-panel')
  await host.locator('#ask').click({timeout:3500})
  const input=host.locator('textarea')
  for(const question of ['这个是什么意思？','举个例子']){
    await input.pressSequentially(question)
    await input.press('Enter')
    await page.waitForTimeout(500)
  }
  assert.equal(await host.locator('.assistant').count(),2)
  await page.screenshot({path:'test-results/live.png'})
  await host.locator('#close').click()
  await page.waitForTimeout(300)
  console.log('offset',before,await y())
  assert.equal(await y(),before)
  assert.equal(await answer.innerText(),original)
  assert.equal(await composer.evaluate(e=>e.value??e.innerText.trim()),'')
  console.log('PASS online ChatGPT')
} catch(e) {
  await page.screenshot({path:'test-results/error.png'})
  throw e
} finally { await ctx.close() }

// Capture the installed extension against a synthetic conversation, entirely offline.
import { chromium } from 'playwright'
import { resolve } from 'node:path'

const dir = resolve('src')
const context = await chromium.launchPersistentContext('', {
  channel:'chromium', headless:true, deviceScaleFactor:2, colorScheme:'light',
  args:['--disable-extensions-except='+dir,'--load-extension='+dir]
})
try {
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker')
  for (const language of ['en','zh-CN']) {
    const en = language==='en'
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    await worker.evaluate(language=>chrome.storage.local.set({language,preferred:language==='en'?'gemini':'deepseek'}),language)
    await page.setViewportSize({width:350,height:600})
    await page.goto(new URL('settings.html',worker.url()).href)
    await page.waitForSelector('#provider:enabled')
    await page.locator('body').screenshot({path:'docs/images/settings-'+language+'.png'})
    await page.setViewportSize({width:960,height:548})
    const prompt = en?'Why does my raise feel so small?':'工资涨了，为什么还是存不下钱？'
    const reply = en ? `
      <h1>What your raise buys you</h1>
      A bigger paycheck can still leave you with less to spend. It depends on how fast prices rise.
      <p>If your pay goes up by 3% but <b>inflation</b> reaches 5%, your purchasing power falls by about 2%.</p>
      <h2>Check your own expenses</h2>
      Compare what you paid for rent, groceries and transport last year with what you pay today. Your own costs may have risen faster than the average.` : `
      <h1>先看看涨薪后能买到什么</h1>
      到手的工资变多了，能买到的东西却可能变少。关键在于，工资和物价哪个涨得更快。
      <p>假设今年工资涨了 3%，同期的<b>通货膨胀</b>率是 5%，那么你的实际购买力反而下降了约 2%。</p>
      <h2>再算算自己的生活开销</h2>
      把今年的房租、买菜和通勤费用与去年同期对比一下。你经常购买的东西，涨幅可能比平均水平更高。`
    await page.route('**/*', route=>route.fulfill({contentType:'text/html; charset=utf-8',body:`
      <!doctype html><html lang="${language}"><meta charset="utf-8"><style>
      body{margin:0;color:#202322;background:linear-gradient(110deg,#fff 46%,#eaf1ef);font:18px/1.65 system-ui}
      main{width:454px;margin:50px 0 0 48px}
      aside{width:fit-content;margin-left:auto;padding:10px 19px;background:#e5eeeb;border-radius:26px;font-size:16px}
      h1{font-size:25px;margin:32px 0 10px}h2{font-size:20px;margin:22px 0 6px}p{margin:16px 0}
      b{background:#c6efe2;font-weight:600;border-radius:4px}
      </style><main><aside>${prompt}</aside><article data-message-author-role="assistant">${reply}</article></main>`}))
    await page.goto('https://chatgpt.com/c/demo')
    const panel=page.locator('waitwhat-panel')
    const r=await page.locator('b').boundingBox()
    await page.mouse.move(r.x+1,r.y+10)
    await page.mouse.down()
    await page.mouse.move(r.x+r.width-1,r.y+10,{steps:10})
    await page.mouse.up()
    await panel.locator('#ask').click()
    await panel.locator('#quick button').first().click()
    await panel.locator('.assistant').waitFor()
    await panel.locator('textarea').fill(en?'Can you give me an example?':'能举个生活中的例子吗？')
    await panel.locator('#send').click()
    await panel.locator('.assistant').nth(1).waitFor()
    const box=await panel.locator('section').boundingBox()
    await page.mouse.move(box.x+100,box.y+25)
    await page.mouse.down()
    await page.mouse.move(960-box.width-44+100,(548-box.height)/2+25,{steps:10})
    await page.mouse.up()
    await page.mouse.move(0,0)
    await page.screenshot({path:'docs/images/demo-'+language+'.png',caret:'hide'})
    await page.close()
  }
} finally { await context.close() }

import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

await mkdir('src/icons',{recursive:true})
const browser = await chromium.launch({channel:'chromium'})
try {
  const page = await browser.newPage()
  for (const size of [16,32,48,128]) {
    await page.setViewportSize({width:size,height:size})
    await page.setContent(`<style>body{margin:0}</style>
      <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="1" width="30" height="30" rx="8" fill="#096659" stroke="#68d8b8" stroke-width="1.3"/>
        <path d="M10 8v16" stroke="white" stroke-width="4" stroke-linecap="round"/>
        <path d="M10 10q0 8 8 8h5m-4-5 5 5-5 5" stroke="#a0ffdb" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`)
    await page.screenshot({path:`src/icons/${size}.png`,omitBackground:true})
  }
} finally { await browser.close() }

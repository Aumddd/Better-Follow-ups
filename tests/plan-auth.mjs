// Local capability probe only. No ChatGPT login, real codes, tokens or external requests.
import {chromium} from 'playwright'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'

const dir = await mkdtemp(join(tmpdir(),'waitwhat-auth-'))
let context, base, chromeCallback
const hits = []
const server = createServer((req,res) => {
  hits.push(req.url)
  if (req.url === '/standard' || req.url === '/local') {
    const target = req.url === '/standard' ? chromeCallback : base+'/auth/callback'
    res.writeHead(302,{Location:target+'?code=synthetic'})
  } else res.writeHead(200,{'Content-Type':'text/html'})
  res.end('Synthetic callback')
})
try {
  await writeFile(join(dir,'manifest.json'),JSON.stringify({
    manifest_version:3,name:'WaitWhat auth probe',version:'1.0',
    permissions:['identity'],background:{service_worker:'worker.js'}
  }))
  await writeFile(join(dir,'worker.js'),'chrome.runtime.onInstalled.addListener(()=>{})')
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
  base = 'http://127.0.0.1:'+server.address().port
  context = await chromium.launchPersistentContext('',{channel:'chromium',headless:true,
    args:['--disable-extensions-except='+dir,'--load-extension='+dir]})
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker')
  const capabilities = await worker.evaluate(()=>({
    callback:chrome.identity.getRedirectURL('auth/callback'),
    sockets:typeof chrome.sockets?.tcpServer, direct:typeof globalThis.TCPServerSocket
  }))
  chromeCallback = capabilities.callback
  console.log(context.browser().version(),capabilities)
  const attempt = path => worker.evaluate(async url=>{
    try {
      return await chrome.identity.launchWebAuthFlow({url,interactive:false,timeoutMsForNonInteractive:5000})
    } catch(error) { return error.message }
  },base+path)
  const standard = await attempt('/standard')
  const local = await attempt('/local')
  console.log({standard,local,hits})
  assert.equal(standard,chromeCallback+'?code=synthetic')
  assert.ok(hits.includes('/local'))
  if (local === base+'/auth/callback?code=synthetic') console.log('Loopback delivered to extension')
  else assert.ok(hits.includes('/auth/callback?code=synthetic'))
} finally {
  await context?.close()
  server.close()
  await rm(dir,{recursive:true,force:true})
}

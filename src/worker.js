importScripts('i18n.js','api.js')
chrome.storage.onChanged.addListener(async (changes,area)=>{
  if (area !== 'local' || !changes.language) return
  for (const tab of await chrome.tabs.query({})) {
    if (tab.id) chrome.tabs.sendMessage(tab.id,{type:'language',language:changes.language.newValue}).catch(()=>{})
  }
})

// Only accept top-level content scripts from the exact HTTPS sites in the manifest.
const sites = new Set(chrome.runtime.getManifest().content_scripts[0].matches.map(pattern=>new URL(pattern).origin))
function trusted(sender) {
  return sender?.frameId === 0 && sites.has(sender.origin)
}

async function handle(msg,onText,signal) {
  await ready
  const {config,language} = await chrome.storage.local.get(['config','language'])
  const locale = wwLang.set(language)
  const labels = {deepseek:'DeepSeek Flash',gemini:'Gemini Flash-Lite',openai:'GPT-4.1 mini'}
  const mode = !config ? '模拟回答' : labels[presetId(config)] || new URL(config.base).hostname
  const id = config?.id || 'mock'
  if (msg.type === 'mode') return {id,mode,locale}
  if (msg.id !== id) return {id,mode,error:'接口已更改，请确认后重新发送。'}
  if (!config) return {id,mode}
  const {system,selection,context} = wwLang.copy
  const messages = [
    {role:'system',content:system+' ($...$, $$...$$)'},
    {role:'user',content:JSON.stringify({[selection]:msg.quote,[context]:msg.context})},
    ...msg.history
  ]
  try { return {id,mode,answer:await request(config,messages,onText,signal)} }
  catch (error) { return {id,mode,error:explain(error)} }
}

chrome.runtime.onMessage.addListener((msg,sender,respond)=>{
  if (!trusted(sender) || msg?.type !== 'mode') return
  handle(msg).then(respond,()=>respond({error:'无法读取配置，请重新加载插件。'}))
  return true
})

// A separate port keeps simultaneous branches and tabs independent.
chrome.runtime.onConnect.addListener(port=>{
  if (port.name !== 'answer' || !trusted(port.sender)) return port.disconnect()
  const controller = new AbortController()
  port.onDisconnect.addListener(()=>controller.abort())
  async function start(msg) {
    port.onMessage.removeListener(start)
    const timeout = setTimeout(()=>controller.abort(new DOMException('Timeout','TimeoutError')),90000)
    try {
      const result = await handle(msg,delta=>port.postMessage({delta}),controller.signal)
      port.postMessage({result})
    } catch {
      if (!controller.signal.aborted) port.postMessage({result:{error:'连接中断，请稍后重试。'}})
    } finally { clearTimeout(timeout) }
  }
  port.onMessage.addListener(start)
})

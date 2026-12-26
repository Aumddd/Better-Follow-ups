// Enable in a public build only. The private build never contacts GitHub.
const syncModels = false
const catalogURL = 'https://raw.githubusercontent.com/Aumddd/Better-Interjections/main/config/models.json'
const bundledVersion = 1
const labels = {deepseek:'DeepSeek Flash',gemini:'Gemini Flash-Lite',openai:'GPT-4.1 mini'}

function exactKeys(obj, keys) {
  return obj && typeof obj==='object' && !Array.isArray(obj) &&
    Object.keys(obj).length===keys.length && keys.every(key=>Object.hasOwn(obj,key))
}
function validCatalog(data) {
  const keys=Object.keys(providers)
  return exactKeys(data,['version','providers']) && Number.isSafeInteger(data.version) &&
    data.version>0 && exactKeys(data.providers,keys) && keys.every(key=>{
      const row=data.providers[key]
      return exactKeys(row,['model','name']) && typeof row.model==='string' &&
        /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/.test(row.model) &&
        typeof row.name==='string' && /^[A-Za-z0-9][A-Za-z0-9 ._()-]{0,63}$/.test(row.name)
    })
}
function activeCatalog(data) {
  return syncModels && validCatalog(data) && data.version>bundledVersion ? data : null
}
function resolveModel(config, catalog) {
  const id=presetId(config)
  const row=activeCatalog(catalog)?.providers[id]
  return {config:row ? {...config,model:row.model} : config,
    mode:row?.name || labels[id] || (config ? new URL(config.base).hostname : '模拟回答')}
}

let checking
function checkModels() {
  if (!syncModels || checking) return checking
  checking=refreshCatalog().catch(()=>{}).finally(()=>{ checking=null })
  return checking
}
async function refreshCatalog() {
  await ready
  const storage=chrome.storage.local
  const {catalog,lastCheck}=await storage.get(['catalog','lastCheck'])
  const now=Date.now()
  if (lastCheck<=now && now-lastCheck<86400000) return
  await storage.set({lastCheck:now})
  const response=await fetch(catalogURL,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
    cache:'no-store',signal:AbortSignal.timeout(5000)})
  if (!response.ok || !response.body) return
  const reader=response.body.getReader()
  const bytes=new Uint8Array(4096)
  let used=0
  while (true) {
    const {value,done}=await reader.read()
    if (done) break
    if (used+value.length>bytes.length) return reader.cancel()
    bytes.set(value,used)
    used+=value.length
  }
  const next=activeCatalog(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,used))))
  if (next && next.version>(activeCatalog(catalog)?.version || bundledVersion)) await storage.set({catalog:next})
}

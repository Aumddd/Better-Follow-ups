const get = id => document.getElementById(id)
const key = get('key'), base = get('base'), model = get('model')
const save = get('save'), remove = get('remove'), status = document.querySelector('output')
const {t} = wwLang
const language = get('language')
const fields = Object.entries({
  'label[for=key]':'API Key',
  '#custom label':'API 基础地址',
  '#custom label:nth-of-type(2)':'模型名称',
  '#custom small':'接口说明',
  'form > p':'隐私说明',
  '#probe p':'测试说明',
  '#test':'测试已保存的 API',
  '#remove':'移除密钥，恢复模拟回答'
}).map(([selector,id])=>{
  const node=document.querySelector(selector).firstChild
  return [node,node.textContent,id]
})
function localize() {
  document.documentElement.lang=wwLang.code
  const brand=wwLang.code.startsWith('zh')?'更好的插嘴':'Better Interjections'
  get('brand').textContent=brand
  document.title=brand+' · '+t('API 设置')
  for (const [node,original,id] of fields) node.textContent=wwLang.code==='zh-CN'?original:t(id)
  language.querySelector('span').textContent=wwLang.names[wwLang.code]
  language.title=t('切换语言')
  get('model').placeholder=t('模型名称')
  updateLabels()
}
language.onclick=async()=>{
  const codes=wwLang.codes
  const next=codes[(codes.indexOf(wwLang.code)+1)%codes.length]
  wwLang.set(next)
  await chrome.storage.local.set({language:next})
  status.textContent=''
  localize()
}
let current, entries
const picker=get('provider')
const link=document.querySelector('a')
function display(config,selection) {
  current=config
  picker.value=selection || (config ? presetId(config) : suggestedProvider())
  key.value=''
  const custom=config && presetId(config)==='custom'
  base.value=custom?config.base:''
  model.value=custom?config.model:''
  updateLabels()
}
function updateLabels() {
  const preset=providers[picker.value]
  const active=current && presetId(current)===picker.value
  picker.setAttribute('aria-label',t('服务商'))
  get('customOption').textContent=t('自定义 API')
  get('custom').hidden=!!preset
  base.disabled=model.disabled=!!preset
  link.hidden=!preset
  if (preset) {
    link.href=preset.portal
    link.textContent=t('获取 DeepSeek API Key ↗').replace('DeepSeek',preset.name).replace('a OpenAI','an OpenAI')
  }
  key.placeholder=active?t('已保存 · 输入新密钥替换'):wwLang.copy.placeholder
  get('mode').textContent=current && !active ? t('当前使用')+' '+new URL(current.base).hostname : ''
  get('terms').hidden=picker.value!=='gemini'
  get('terms').textContent=t('免费层数据可能用于改进产品，请勿提交敏感信息。')
  remove.hidden=get('probe').hidden=!active
  save.textContent=t(preset?'验证并保存':'保存自定义接口')
}
picker.onchange=()=>{
  key.value=''
  status.textContent=''
  updateLabels()
  // The popup closes when the key portal opens. Remember only the choice.
  chrome.storage.local.set({preferred:picker.value})
}
ready.then(()=>chrome.storage.local.get(['config','language','preferred','catalog'])).then(({config,language,preferred,catalog})=>{
  const resolved=resolveModel(config,catalog).config
  entries=activeCatalog(catalog)?.providers
  wwLang.set(language)
  display(resolved, Object.hasOwn(providers,preferred) || preferred==='custom'?preferred:null)
  localize()
  picker.disabled=save.disabled=false
})

async function revoke(old, next) {
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true})
  if (tab?.id) chrome.tabs.sendMessage(tab.id,{type:'modeChanged'}).catch(()=>{})
  if (!old || (next && originFor(old.base) === originFor(next.base))) return
  await chrome.permissions.remove({origins:[originFor(old.base)]}).catch(()=>{})
}
document.querySelector('form').onsubmit = async event => {
  event.preventDefault()
  const preset=providers[picker.value]
  const config = {provider:picker.value,base:preset?.base,model:entries?.[picker.value]?.model || preset?.model,key:key.value.trim(),id:crypto.randomUUID()}
  if (!/^[!-~]+$/.test(config.key)) return status.textContent=t('请粘贴有效的密钥。')
  if (!preset) {
    if (!base.value.trim() || !model.value.trim()) return status.textContent=t('请同时填写基础地址和模型名称。')
    config.base = base.value.trim().replace(/\/+$/,'').replace(/\/chat\/completions$/,'')
    config.model = model.value.trim()
  }
  let origin
  try { origin = originFor(config.base) }
  catch { return status.textContent=t('请使用不带参数的 HTTPS 地址。') }
  picker.disabled = save.disabled = remove.disabled = get('test').disabled = true
  status.textContent=t('正在连接…')
  try {
    if (!await chrome.permissions.request({origins:[origin]})) throw Error('未授权，设置未更改。')
    const verify = !!preset
    if (verify) await request(config)
    await ready
    await chrome.storage.local.set({config,preferred:config.provider})
    await revoke(current,config)
    display(config)
    status.textContent=t(verify ? '验证成功，可以回到对话页追问了。' : '已保存，首次提问时验证接口。')
  } catch (error) {
    status.textContent=t(explain(error))
  } finally { picker.disabled = save.disabled = remove.disabled = get('test').disabled = false }
}
remove.onclick = async () => {
  await chrome.storage.local.remove('config')
  await revoke(current)
  display(null,picker.value)
  status.textContent=t('已移除密钥。')
}

get('test').onclick = async event => {
  if (!event.isTrusted || !current || presetId(current)!==picker.value) return
  picker.disabled = save.disabled = remove.disabled = get('test').disabled = true
  status.textContent=t('正在测试已保存的模型…')
  let chunks = 0
  try {
    const answer = await request(current,[{role:'user',content:wwLang.copy.probe}],()=>chunks++)
    status.textContent=t(answer.trim() !== 'OK' ? '收到的回答不是 OK。' :
      chunks ? '测试成功，收到流式回答 OK。' : '测试成功，收到普通回答 OK。')
  } catch (error) { status.textContent=t(explain(error)) }
  finally { picker.disabled = save.disabled = remove.disabled = get('test').disabled = false }
}

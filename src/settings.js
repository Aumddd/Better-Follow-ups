const get = id => document.getElementById(id)
const key = get('key'), base = get('base'), model = get('model')
const save = get('save'), remove = get('remove'), status = document.querySelector('output')
const {t} = wwLang
const language = get('language')
const fields = Object.entries({
  'a':'获取 DeepSeek API Key ↗',
  'summary':'其他兼容接口',
  'details label':'API 基础地址',
  'details label:nth-of-type(2)':'模型名称',
  'details small':'接口说明',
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
  document.title='WaitWhat · '+t('API 设置')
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
let current
function display(config) {
  current = config
  key.value = ''
  const custom = config && config.base !== defaults.base
  base.value = custom ? config.base : ''
  model.value = custom ? config.model : ''
  document.querySelector('details').open = !!custom
  updateLabels()
}
function updateLabels() {
  const config=current
  const custom=config && config.base !== defaults.base
  key.placeholder=config?t('已保存 · 输入新密钥替换'):wwLang.code==='zh-CN'?'粘贴 DeepSeek API Key':'DeepSeek API Key'
  get('mode').textContent = !config ? t('模拟回答') : custom ? t('自定义 API') : 'DeepSeek Flash'
  remove.hidden = get('probe').hidden = !config
  label()
}
function label() {
  save.textContent = base.value.trim() || model.value.trim() ? t('保存自定义接口') : t('验证并保存')
}
base.oninput = model.oninput = label
ready.then(()=>chrome.storage.local.get(['config','language'])).then(({config,language})=>{
  wwLang.set(language)
  display(config)
  localize()
})

async function revoke(old, next) {
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true})
  if (tab?.id) chrome.tabs.sendMessage(tab.id,{type:'modeChanged'}).catch(()=>{})
  if (!old || (next && originFor(old.base) === originFor(next.base))) return
  await chrome.permissions.remove({origins:[originFor(old.base)]}).catch(()=>{})
}
document.querySelector('form').onsubmit = async event => {
  event.preventDefault()
  const config = {...defaults,key:key.value.trim(),id:crypto.randomUUID()}
  if (!/^[!-~]+$/.test(config.key)) return status.textContent=t('请粘贴有效的密钥。')
  if (base.value.trim() || model.value.trim()) {
    if (!base.value.trim() || !model.value.trim()) return status.textContent=t('请同时填写基础地址和模型名称。')
    config.base = base.value.trim().replace(/\/+$/,'').replace(/\/chat\/completions$/,'')
    config.model = model.value.trim()
  }
  let origin
  try { origin = originFor(config.base) }
  catch { return status.textContent=t('请使用不带参数的 HTTPS 地址。') }
  save.disabled = remove.disabled = get('test').disabled = true
  status.textContent=t('正在连接…')
  try {
    if (!await chrome.permissions.request({origins:[origin]})) throw Error('未授权，设置未更改。')
    const verify = config.base === defaults.base
    if (verify) await request(config)
    await ready
    await chrome.storage.local.set({config})
    await revoke(current,config)
    display(config)
    status.textContent=t(verify ? '验证成功，可以回到对话页追问了。' : '已保存，首次提问时验证接口。')
  } catch (error) {
    status.textContent=t(explain(error))
  } finally { save.disabled = remove.disabled = get('test').disabled = false }
}
remove.onclick = async () => {
  await chrome.storage.local.remove('config')
  await revoke(current)
  display(null)
  status.textContent=t('已移除密钥。')
}

get('test').onclick = async event => {
  if (!event.isTrusted || !current) return
  save.disabled = remove.disabled = get('test').disabled = true
  status.textContent=t('正在测试已保存的模型…')
  let chunks = 0
  try {
    const answer = await request(current,[{role:'user',content:'只回复 OK'}],()=>chunks++)
    status.textContent=t(answer.trim() !== 'OK' ? '收到的回答不是 OK。' :
      chunks ? '测试成功，收到流式回答 OK。' : '测试成功，收到普通回答 OK。')
  } catch (error) { status.textContent=t(explain(error)) }
  finally { save.disabled = remove.disabled = get('test').disabled = false }
}

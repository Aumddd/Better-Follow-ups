const get = id => document.getElementById(id)
const key = get('key'), base = get('base'), model = get('model')
const save = get('save'), remove = get('remove'), status = document.querySelector('output')
let current
function display(config) {
  current = config
  key.value = ''
  const custom = config && config.base !== defaults.base
  base.value = custom ? config.base : ''
  model.value = custom ? config.model : ''
  document.querySelector('details').open = !!custom
  key.placeholder = config ? '已保存 · 输入新密钥替换' : '粘贴 DeepSeek API Key'
  get('mode').textContent = !config ? '模拟回答' : custom ? '自定义 API' : 'DeepSeek Flash'
  remove.hidden = get('probe').hidden = !config
  label()
}
function label() {
  save.textContent = base.value.trim() || model.value.trim() ? '保存自定义接口' : '验证并保存'
}
base.oninput = model.oninput = label
ready.then(()=>chrome.storage.local.get('config')).then(({config})=>display(config))

async function revoke(old, next) {
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true})
  if (tab?.id) chrome.tabs.sendMessage(tab.id,{type:'modeChanged'}).catch(()=>{})
  if (!old || (next && originFor(old.base) === originFor(next.base))) return
  await chrome.permissions.remove({origins:[originFor(old.base)]}).catch(()=>{})
}
document.querySelector('form').onsubmit = async event => {
  event.preventDefault()
  const config = {...defaults,key:key.value.trim(),id:crypto.randomUUID()}
  if (!/^[!-~]+$/.test(config.key)) return status.textContent='请粘贴有效的密钥。'
  if (base.value.trim() || model.value.trim()) {
    if (!base.value.trim() || !model.value.trim()) return status.textContent='请同时填写基础地址和模型名称。'
    config.base = base.value.trim().replace(/\/+$/,'').replace(/\/chat\/completions$/,'')
    config.model = model.value.trim()
  }
  let origin
  try { origin = originFor(config.base) }
  catch { return status.textContent='请使用不带参数的 HTTPS 地址。' }
  save.disabled = remove.disabled = get('test').disabled = true
  status.textContent='正在连接…'
  try {
    if (!await chrome.permissions.request({origins:[origin]})) throw Error('未授权，设置未更改。')
    const verify = config.base === defaults.base
    if (verify) await request(config)
    await ready
    await chrome.storage.local.set({config})
    await revoke(current,config)
    display(config)
    status.textContent=verify ? '验证成功，可以回到 ChatGPT 追问了。' : '已保存，首次提问时验证接口。'
  } catch (error) {
    status.textContent=explain(error)
  } finally { save.disabled = remove.disabled = get('test').disabled = false }
}
remove.onclick = async () => {
  await chrome.storage.local.remove('config')
  await revoke(current)
  display(null)
  status.textContent='已移除密钥。'
}

get('test').onclick = async event => {
  if (!event.isTrusted || !current) return
  save.disabled = remove.disabled = get('test').disabled = true
  status.textContent = '正在测试已保存的模型…'
  let chunks = 0
  try {
    const answer = await request(current,[{role:'user',content:'只回复 OK'}],()=>chunks++)
    const format = chunks ? '流式' : '普通'
    status.textContent = answer.trim() === 'OK'
      ? '测试成功，收到'+format+'回答 OK。'
      : '已收到'+format+'回答，但内容不是 OK。'
  } catch (error) { status.textContent = explain(error) }
  finally { save.disabled = remove.disabled = get('test').disabled = false }
}

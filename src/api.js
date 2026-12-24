const defaults = {base:'https://api.deepseek.com', model:'deepseek-flash'}
const ready = chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'})

function originFor(base) {
  const url = new URL(base)
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw Error()
  return 'https://' + url.hostname + '/*'
}

async function request(config, messages) {
  const {base, key, model} = config
  if (!await chrome.permissions.contains({origins:[originFor(base)]})) throw Error('请点击插件图标，重新授权接口地址。')
  const headers = {Authorization:'Bearer '+key}
  const options = {headers,redirect:'error',credentials:'omit',signal:AbortSignal.timeout(messages ? 28000 : 10000)}
  if (messages) {
    headers['Content-Type'] = 'application/json'
    options.method = 'POST'
    const body = {model, messages, stream:false}
    if (base === defaults.base) body.thinking = {type:'disabled'}
    options.body = JSON.stringify(body)
  }
  const response = await fetch(base+(messages ? '/chat/completions' : '/models'),options)
  if (!response.ok) {
    const errors = {401:'密钥无效，请检查 API Key。',402:'API 余额不足。',403:'无权使用该服务或模型。',404:'请检查接口地址和模型名称。',429:'请求过多或额度不足，请稍后再试。'}
    throw Error(errors[response.status] || '接口请求失败（'+response.status+'）。')
  }
  const result = await response.json()
  if (!messages) {
    if (!result.data?.some(m=>m.id===model)) throw Error('此密钥无法使用 DeepSeek Flash。')
    return
  }
  const answer = result.choices?.[0]?.message?.content
  if (typeof answer !== 'string' || !answer.trim()) throw Error('未收到文字回答，请检查模型。')
  return answer
}

function explain(error) {
  if (error.name === 'TimeoutError') return '等待超时，请稍后再试。'
  return error.constructor === Error ? error.message : '连接失败，请检查网络和接口地址。'
}

const providers = {
  deepseek:{name:'DeepSeek',model:'deepseek-flash',base:'https://api.deepseek.com',portal:'https://platform.deepseek.com/api_keys'},
  gemini:{name:'Gemini',model:'gemini-3.1-flash-lite',base:'https://generativelanguage.googleapis.com/v1beta/openai',portal:'https://aistudio.google.com/apikey'},
  openai:{name:'OpenAI',model:'gpt-4.1-mini',base:'https://api.openai.com/v1',portal:'https://platform.openai.com/api-keys'}
}
const defaults = providers.deepseek
function presetId(config) {
  if (!config || config.provider === 'custom') return 'custom'
  if (Object.hasOwn(providers,config.provider) && providers[config.provider].base===config.base) return config.provider
  return Object.keys(providers).find(id=>providers[id].base===config.base && providers[id].model===config.model) || 'custom'
}
function suggestedProvider(zone=Intl.DateTimeFormat().resolvedOptions().timeZone,lang=chrome.i18n.getUILanguage()) {
  if (['Asia/Shanghai','Asia/Urumqi','Asia/Chongqing','Asia/Harbin','Asia/Kashgar','PRC'].includes(zone)) return 'deepseek'
  if ((!zone || zone==='UTC' || zone==='Etc/UTC') && /^zh[-_]CN$/i.test(lang)) return 'deepseek'
  return 'gemini'
}
const ready = chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'})

function originFor(base) {
  const url = new URL(base)
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw Error()
  return 'https://' + url.hostname + '/*'
}

async function request(config, messages, onText, signal) {
  const {base, key, model} = config
  if (!await chrome.permissions.contains({origins:[originFor(base)]})) throw Error('请点击插件图标，重新授权接口地址。')
  const headers = {Authorization:'Bearer '+key}
  const options = {headers,redirect:'error',credentials:'omit',signal:signal || AbortSignal.timeout(messages ? 90000 : 10000)}
  if (messages) {
    headers['Content-Type'] = 'application/json'
    options.method = 'POST'
    const body = {model, messages, stream:!!onText}
    if (base === defaults.base) body.thinking = {type:'disabled'}
    options.body = JSON.stringify(body)
  }
  const path = messages ? '/chat/completions' : base===defaults.base ? '/models' : '/models/'+encodeURIComponent(model)
  const response = await fetch(base+path,options)
  if (!response.ok) {
    const errors = {401:'密钥无效，请检查 API Key。',402:'API 余额不足。',403:'无权使用该服务或模型。',404:'请检查接口地址和模型名称。',429:'请求过多或额度不足，请稍后再试。'}
    throw Error(errors[response.status] || 'HTTP '+response.status)
  }
  if (onText && response.headers.get('content-type')?.includes('text/event-stream')) {
    return readStream(response, onText)
  }
  const result = await response.json()
  if (!messages) {
    if (base===defaults.base) {
      if (!result.data?.some(m=>m.id===model)) throw Error('此密钥无法使用 DeepSeek Flash。')
    } else if (![model,'models/'+model].includes(result.id)) throw Error('请检查接口地址和模型名称。')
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

// Decode across both UTF-8 byte boundaries and SSE event boundaries.
async function readStream(response, onText) {
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = '', answer = '', finished = false
  try {
    while (!finished) {
      const {done,value} = await reader.read()
      buffer += done ? '\n\n' : value
      let boundary
      while ((boundary = /\r?\n\r?\n/.exec(buffer))) {
        const event = buffer.slice(0,boundary.index)
        buffer = buffer.slice(boundary.index + boundary[0].length)
        const data = event.split(/\r?\n/).filter(line=>line.startsWith('data:'))
          .map(line=>line.slice(5).trimStart()).join('\n').trim()
        if (!data) continue
        if (data === '[DONE]') { finished = true; break }
        const chunk = JSON.parse(data)
        if (chunk.error) throw Error('服务返回错误，请检查模型或额度。')
        const choice = chunk.choices?.[0]
        const part = choice?.delta?.content
        if (typeof part === 'string' && part) {
          answer += part
          onText(part)
        }
        if (choice?.finish_reason) { finished = true; break }
      }
      if (done) break
    }
  } finally { await reader.cancel().catch(()=>{}) }
  if (!finished) throw Error('回答中断，未收到完整结果。')
  if (!answer.trim()) throw Error('未收到文字回答，请检查模型。')
  return answer
}

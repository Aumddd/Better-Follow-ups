// Local examples only. Never send selected text or questions in demo mode.
function mockReply({quote,history}) {
  const copy = wwLang.copy
  const text = quote.toLowerCase()
  const matches = key => wwLang.topics.some(topic=>text.includes(topic[key].toLowerCase()))
  if (matches('power') || /pouvoir d'achat/.test(text)) return copy.purchasing
  const known = matches('inflation') || /通胀|通膨/.test(text)
  const question = history.at(-1).text.trim()
  const example = question === wwLang.t('举个例子') || /例子|举例|舉例|example/i.test(question)
  let answer = copy.explain
  if (example) answer = copy.example
  else if (history.length > 1 && question !== wwLang.t('解释一下')) {
    answer = history.length === 3 ? copy.example : copy.purchasing
  }
  return known ? answer : copy.demo+'\n\n'+answer
}

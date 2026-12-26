// Replace this boundary when a model provider is available.
function mockReply({ quote, context, history }) {
  if (wwLang.code !== 'zh-CN') {
    if (/联邦学习|聯邦學習|federated learning|連合学習|연합 학습|aprendizaje federado|apprentissage fédéré|föderiertes lernen|aprendizado federado|федеративное обучение/i.test(quote)) return wwLang.t('联邦学习示例')
    const gradient=/梯度下降|gradient descent|勾配降下|경사 하강|descenso de gradiente|descente de gradient|gradientenabstieg|descida do gradiente|градиентный спуск/i
    return wwLang.t(gradient.test(quote)?'梯度下降示例':'演示')
  }
  const topic = quote.length > 45 ? quote.slice(0, 45) + '…' : quote
  const question = history.at(-1).text
  const example = /例子|举例|比如|比喻|通俗|example/i.test(question)
  if (quote.includes('梯度下降')) {
    if (/公式|数学/.test(question)) return String.raw`**梯度下降的更新公式**

$$w_{t+1}=w_t-\eta \frac{\partial L}{\partial w}$$

- $w_t$ 是当前参数。
- $\eta$ 是学习率，决定步子大小。
- $L$ 是损失函数，衡量预测误差。`
    if (example) return '想象你在雾里下山。每走一步，先看看脚下哪边最陡，再沿那边往下走一小步。山的高度代表误差，步子的大小就是学习率。'
    if (/学习率|步子/.test(question)) return '学习率决定每次调整参数的幅度。太大可能跨过最低点，太小又会走得很慢。'
    if (history.length > 1) return '例如模型预测 8，实际值是 5。若直接调整预测值来减小平方误差，一小步可以把 8 调到 7.4，再逐渐靠近 5。'
    return '**梯度下降**是一种逐步减小误差的方法。模型先算出参数往哪个方向改变会让损失增大最快，再朝相反方向调整一点。' +
      (context.includes('联邦学习') ? '在联邦学习里，各台设备可以用自己的数据完成这些调整，再汇总更新。' : '重复很多次，模型通常就会预测得更准。')
  }
  if (quote === '联邦学习') return example || history.length > 1
    ? '比如多家医院各自用本院数据训练模型，再汇总模型更新，原始病历留在各家医院。'
    : '联邦学习让多个参与方共同训练模型。每一方保留本地数据，把模型更新交给系统汇总。'
  return '这是第 ' + Math.ceil(history.length / 2) + ' 轮模拟追问，仍围绕「' + topic + '」。当前没有连接 AI，可选中「梯度下降」或「联邦学习」体验预设讲解。'
}

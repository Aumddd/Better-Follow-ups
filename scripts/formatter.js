import MarkdownIt from 'markdown-it'
import katex from 'katex'

// Only repair recognizable groups of math commands inside a formula.
// Preserve TeX text, named operators and environments where \\ separates rows.
const symbols = new Set(('alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega nabla partial infty leftarrow rightarrow Leftarrow Rightarrow mapsto cdot times div pm leq geq neq approx sum prod int').split(' '))

function normalizeMath(source) {
  if (/\\(?:begin|end|text\w*|operatorname|mathrm|mathbf|mathit|mathtt|mathsf|verb)\b/.test(source)) return source
  const words = /(?<!\\)(\\*)([a-zA-Z]+)/g
  const missing = new Set()
  for (const [,slashes,name] of source.matchAll(words)) {
    if (!slashes && symbols.has(name)) missing.add(name)
  }
  // A pair of variable names alone is ambiguous. Require an operator too.
  const repairMissing = missing.size >= 2 && [...missing].some(name=>
    /^(?:leftarrow|rightarrow|Leftarrow|Rightarrow|mapsto|nabla|partial|cdot|times|leq|geq|neq|approx)$/.test(name))
  return source.replace(words,(word,slashes,name)=>{
    if (!symbols.has(name)) return word
    if (slashes.length === 2 || (!slashes && repairMissing)) return '\\'+name
    return word
  })
}

let parser
function createParser() {
  const md = new MarkdownIt({html:false, breaks:true, linkify:false, maxNesting:24})
  const escape = md.utils.escapeHtml
  // Never fetch images from a response. Links require a deliberate click.
  md.validateLink = url => /^https?:\/\//i.test(url)
  md.renderer.rules.image = (tokens,i) => escape(tokens[i].content)
  md.renderer.rules.link_open = (tokens,i,options,env,renderer) => {
    tokens[i].attrSet('target','_blank')
    tokens[i].attrSet('rel','noopener noreferrer')
    return renderer.renderToken(tokens,i,options)
  }
  md.renderer.rules.table_open = () => '<div class="table-scroll"><table>'
  md.renderer.rules.table_close = () => '</table></div>'

  // Allow both directions at Han/punctuation boundaries so ** can wrap
  // quotes in 区分**“甲”**和乙 or end before a note in **重点**（注）.
  md.inline.ruler.before('emphasis','han_strong',(state,silent)=>{
    const {src,pos,posMax} = state
    if (silent || !src.startsWith('**',pos) || pos+2 >= posMax || src[pos+2] === '*') return false
    const before = src[pos-1] || ''
    const after = src[pos+2]
    const open = /\p{Script=Han}/u.test(before) && /["“‘「『《〈【（(\[]/.test(after)
    const close = /["”’」』》〉】）)\]，。！？：；、]/.test(before) && /\p{Script=Han}/u.test(after)
    if (!open && !close) return false
    // Leave pairing, nesting and incomplete streaming fragments to markdown-it.
    for (let i=0;i<2;i++) {
      state.push('text','',0).content = '*'
      state.delimiters.push({marker:42,length:2,token:state.tokens.length-1,end:-1,open:true,close:true})
    }
    state.pos += 2
    return true
  })

  // Parse before Markdown escapes. Backtick spans and fenced code stay literal.
  md.inline.ruler.before('escape','formula',(state,silent)=>{
    const {src,pos,posMax} = state
    const pair = src.slice(pos,pos+2)
    const open = ['\\(','\\[','$$'].includes(pair) ? pair : src[pos]
    if (open !== "$" && open.length !== 2) return false
    const close = open === '\\(' ? '\\)' : open === '\\[' ? '\\]' : open
    const start = pos+open.length
    const display = open !== '$' && open !== '\\('
    let end = start
    for (;end < posMax && end-start <= 4096;end++) {
      if (src.startsWith(close,end)) break
      if (!display && src[end] === '\n') return false
      if (src[end] === '\\') end++
    }
    if (end+close.length > posMax || !src.startsWith(close,end) || end === start) return false
    if (open === '$') {
      if (/\d/.test(src[end+1])) return false
      // Accept padded inline expressions, but avoid pairing ordinary prices.
      const inner = src.slice(start,end)
      if (inner !== inner.trim() && !/^\s+\S.*\s+$/.test(inner) && !/\\[a-zA-Z]+|[=^_]/.test(inner)) return false
      if (inner !== inner.trim() && !/[\\^_=+*/<>]|^[ \t]*[a-zA-Z][ \t]*$/.test(inner)) return false
    }
    if (!silent) {
      const token = state.push('formula','',0)
      token.content = src.slice(start,end)
      token.meta = {display,raw:src.slice(pos,end+close.length)}
    }
    state.pos = end+close.length
    return true
  })
  const fence = md.renderer.rules.fence
  md.renderer.rules.fence = (tokens,i,...args)=>{
    const token = tokens[i]
    if (token.info.trim() === 'math') {
      const html = math(token.content,true)
      if (html) return html+'\n'
    }
    return fence(tokens,i,...args)
  }
  md.renderer.rules.formula = (tokens,i) => {
    const {content,meta} = tokens[i]
    return math(content,meta.display) || escape(meta.raw)
  }
  function math(content,displayMode) {
    try {
      return katex.renderToString(normalizeMath(content),{
        output:'mathml',displayMode,trust:false,strict:'ignore',
        maxExpand:200,maxSize:10,throwOnError:true
      })
    } catch { return null }
  }
  return md
}

export function render(container,text) {
  try {
    parser ??= createParser()
    const html = parser.render(text)
    if (!container.firstChild) {
      container.innerHTML = html
      return
    }
    // Keep unchanged blocks mounted, including their selections and scroll offsets.
    const next = document.createElement('template')
    next.innerHTML = html
    let old = container.firstChild
    while (old && old.isEqualNode(next.content.firstChild)) {
      old = old.nextSibling
      next.content.firstChild.remove()
    }
    while (old) {
      const node = old
      old = old.nextSibling
      node.remove()
    }
    container.append(next.content)
  } catch { container.textContent = text }
}

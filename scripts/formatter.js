import MarkdownIt from 'markdown-it'
import katex from 'katex'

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

  // Parse before Markdown escapes. Backtick spans and fenced code stay literal.
  md.inline.ruler.before('escape','formula',(state,silent)=>{
    const {src,pos,posMax} = state
    const pair = src.slice(pos,pos+2)
    const open = ['\\(','\\[','$$'].includes(pair) ? pair : src[pos]
    if (open !== "$" && open.length !== 2) return false
    const close = open === '\\(' ? '\\)' : open === '\\[' ? '\\]' : open
    const start = pos+open.length
    const display = open !== '$' && open !== '\\('
    if (open === '$' && /\s/.test(src[start])) return false
    let end = start
    for (;end < posMax && end-start <= 4096;end++) {
      if (src.startsWith(close,end)) break
      if (!display && src[end] === '\n') return false
      if (src[end] === '\\') end++
    }
    if (end+close.length > posMax || !src.startsWith(close,end) || end === start) return false
    if (open === '$' && (/\s/.test(src[end-1]) || /\d/.test(src[end+1]))) return false
    if (!silent) {
      const token = state.push('formula','',0)
      token.content = src.slice(start,end)
      token.meta = {display,raw:src.slice(pos,end+close.length)}
    }
    state.pos = end+close.length
    return true
  })
  md.renderer.rules.formula = (tokens,i) => {
    const {content,meta} = tokens[i]
    try {
      return katex.renderToString(content,{
        output:'mathml',displayMode:meta.display,trust:false,strict:'ignore',
        maxExpand:200,maxSize:10,throwOnError:true
      })
    } catch { return escape(meta.raw) }
  }
  return md
}

export function render(container,text) {
  try {
    parser ??= createParser()
    container.innerHTML = parser.render(text)
  } catch { container.textContent = text }
}

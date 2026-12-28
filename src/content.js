(() => {
  const host = document.createElement('waitwhat-panel')
  host.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483646!important'
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `
    <style>
      :host { font: 14px/1.6 system-ui,sans-serif }
      * { box-sizing:border-box }
      [hidden] { display:none!important }
      #ask, section {
        --bg:white; --ink:#202020; --sub:#6a6a6a; --soft:#f3f3f3; --line:#dedede;
        font:14px/1.6 system-ui,sans-serif; color:var(--ink); background:var(--bg);
        position:absolute; pointer-events:auto; border:1px solid var(--line);
        box-shadow:0 4px 20px #0002,0 1px 3px #0001;
      }
      .dark { --bg:#292929!important; --ink:#fafafa!important; --sub:#bcbcbc!important;
        --soft:#393939!important; --line:#505050!important; color-scheme:dark }
      button { background:transparent; color:inherit; font:inherit; border:none; border-radius:99px;
        display:flex; align-items:center; justify-content:center; cursor:pointer; width:30px; height:30px; padding:0 }
      button:hover,#ask:hover { background:var(--soft) }
      #ask { z-index:1; width:auto; height:34px; font-weight:500; gap:6px; padding:0 13px }
      section { display:flex; flex-direction:column; border-radius:20px; padding:12px;
        width:min(370px,100vw - 20px); max-height:min(460px,100vh - 20px) }
      header { display:flex; align-items:center; gap:8px; padding-left:5px; flex:none }
      header { cursor:grab; touch-action:none; user-select:none }
      header.moving { cursor:grabbing }
      strong { font-weight:600 }
      small { color:var(--sub); font-size:12px }
      #close { margin-left:auto; flex:none }
      section > blockquote { margin:8px 5px 12px; padding-left:10px; color:var(--sub); border-left:3px solid var(--line);
        overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:none }
      #quick { display:flex; gap:8px; margin:0 4px 12px; flex:none }
      #quick button { border:1px solid var(--line); width:auto; padding:3px 9px; height:auto; min-height:30px; font-size:13px }
      #notice { font-size:13px; color:var(--sub); padding:0 5px 8px; overflow-wrap:anywhere }
      #notice:empty { display:none }
      header small { white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
      ::highlight(waitwhat-reply) { text-decoration:underline dashed #8293a9 }
      #log { overflow:auto; overscroll-behavior:contain; scrollbar-width:thin }
      #log > * { overflow-wrap:anywhere; margin:0 5px 14px }
      #log > .user { margin-left:auto; white-space:pre-wrap }
      :is(.assistant,.partial) { line-height:1.7; min-width:0 }
      :is(.assistant,.partial) :is(p,ul,ol,blockquote,pre,.table-scroll,.katex-display) { margin:9px 0 }
      :is(.assistant,.partial) :is(h1,h2,h3,h4,h5,h6) { margin:14px 0 5px; font-size:1.06em; font-weight:650; line-height:1.45 }
      :is(.assistant,.partial) :is(h1,h2) { font-size:1.15em }
      :is(.assistant,.partial) :is(ul,ol) { padding-left:1.55em }
      :is(.assistant,.partial) li + li { margin-top:4px }
      :is(.assistant,.partial) blockquote { border-left:3px solid var(--line); padding-left:10px; color:var(--sub) }
      :is(.assistant,.partial) hr { border:0; border-top:1px solid var(--line); margin:14px 0 }
      :is(.assistant,.partial) a { color:inherit; text-underline-offset:3px }
      :is(.assistant,.partial) code { background:var(--soft); border-radius:5px; padding:2px 4px; font:0.91em/1.6 ui-monospace,monospace }
      :is(.assistant,.partial) :is(pre,.table-scroll,.katex-display) { display:block; overflow-x:auto; scrollbar-width:thin }
      :is(.assistant,.partial) pre { padding:10px 12px; background:var(--soft); border-radius:10px; white-space:pre }
      :is(.assistant,.partial) pre code { padding:0; background:none }
      :is(.assistant,.partial) table { color:inherit; border-collapse:collapse; font-size:13px; min-width:100%; overflow-wrap:normal }
      :is(.assistant,.partial) :is(td,th) { padding:5px 8px; border:1px solid var(--line); white-space:nowrap }
      :is(.assistant,.partial) th { background:var(--soft) }
      /* Allow MathML overhang without adding a vertical scrollbar or widening line spacing. */
      :is(.assistant,.partial) .katex {
        font-size:1.12em; display:inline-block; max-width:100%; vertical-align:middle;
        overflow-x:auto; overflow-y:hidden; padding-block:.7em; margin-block:-.55em
      }
      :is(.assistant,.partial) .katex:has(math[display="block"]) { display:block; margin-block:-.35em }
      :is(.assistant,.partial) math[display="block"] { margin:0 auto; width:max-content }
      :is(.assistant,.partial) math { font-family:math; min-width:max-content }
      :is(.assistant,.partial) > :first-child { margin-top:0 }
      :is(.assistant,.partial) > :last-child { margin-bottom:0 }
      .user { margin-left:auto; background:var(--soft); padding:7px 12px; border-radius:16px;
        max-width:86%; width:fit-content }
      footer { border:1px solid var(--line); border-radius:20px; display:flex; align-items:end; padding:6px; gap:6px }
      footer:focus-within { border-color:var(--sub) }
      textarea { font:inherit; resize:none; color:inherit; background:none; border:0; outline:none;
        flex:1; min-width:0; padding:4px 7px; max-height:100px; field-sizing:content; overscroll-behavior:contain }
      #send { background:var(--ink); color:var(--bg) }
      #send.stopping path { display:none }
      #send.stopping::after { content:""; position:absolute; width:11px; height:11px; border-radius:2px; background:currentColor }
      #send:disabled { opacity:.3; cursor:default }
      svg { width:17px; height:17px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round }
    </style>
    <button id="ask" hidden><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 1-11 7.5L4 20l1.4-4.7A8 8 0 1 1 20 11Z"/></svg>追问</button>
    <section role="dialog" aria-label="支线追问" hidden>
      <header title="拖动窗口，双击恢复自动定位"><button id="back" aria-label="返回上一层" title="返回上一层" hidden><svg viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button><strong>追问</strong><small>模拟回答</small>
        <button id="close" aria-label="收起追问" title="收起追问"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </header>
      <blockquote></blockquote>
      <div id="quick"><button>解释一下</button><button>举个例子</button></div>
      <div id="log" role="log"></div>
      <div id="notice" role="status"></div>
      <footer><textarea rows="1" aria-label="问题" placeholder="想问些什么？"></textarea>
        <button id="send" disabled aria-label="发送追问"><svg viewBox="0 0 24 24"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button>
      </footer>
    </section>`
  const get = selector => root.querySelector(selector)
  const ask = get('#ask'), panel = get('section'), input = get('textarea')
  const log = get('#log'), send = get('#send')
  const assistant = '[data-message-author-role="assistant"],[data-message-role="assistant"],[data-assistant-markdown-root],[data-author="assistant" i],[data-role="assistant" i],[data-testid*="assistant" i],[class*="assistant-message" i]'
  const saved = new Set()
  const ports = new Set()
  let branch, anchor, timer, retry, dragging = false
  const quick = get('#quick')
  const {t} = wwLang
  function translate(locale) {
    host.lang = wwLang.set(locale)
    ask.lastChild.textContent = get('header strong').textContent = t('追问')
    panel.setAttribute('aria-label',t('追问'))
    get('header').title=t('拖动窗口，双击恢复自动定位')
    for (const [id,label] of [['#back','返回上一层'],['#close','收起追问']]) {
      get(id).title=t(label)
      get(id).setAttribute('aria-label',t(label))
    }
    quick.firstElementChild.textContent=t('解释一下')
    quick.lastElementChild.textContent=t('举个例子')
    input.placeholder=t('想问些什么？')
    input.setAttribute('aria-label',wwLang.copy.question)
    if (branch) sync()
    if (host.isConnected) place()
  }
  translate()
  chrome.runtime.sendMessage({type:'mode'}).then(r=>translate(r.locale)).catch(()=>{})

  function nearbyControls() {
    const found = new Set()
    const roots = [document]
    while (roots.length) {
      const root = roots.pop()
      for (const control of root.querySelectorAll('button,[role="button"],[role="menuitem"],[role="toolbar"],[class*="selection-toolbar" i]')) {
        if (control===ask || control===panel || host.contains(control) || host.shadowRoot?.contains(control) || control.disabled || control.getAttribute('aria-hidden')==='true') continue
        const style = getComputedStyle(control)
        if (style.visibility==='hidden' || style.display==='none' || Number(style.opacity)===0) continue
        const r = control.getBoundingClientRect()
        if (r.width < 12 || r.height < 12 || r.bottom < 0 || r.top > innerHeight) continue
        if (r.right < anchor.left-100 || r.left > anchor.right+100 ||
            r.bottom < anchor.top-180 || r.top > anchor.bottom+180) continue
        found.add(r)
      }
      for (const el of root.querySelectorAll('*')) if (el.shadowRoot) roots.push(el.shadowRoot)
    }
    return [...found]
  }

  function avoidNativeOverlap(x,y,width,height) {
    const obstacles=nearbyControls()
    const gap=8
    const collides=(left,top,r)=>left<r.right+gap && left+width>r.left-gap &&
      top<r.bottom+gap && top+height>r.top-gap
    const controls=obstacles.filter(r=>collides(x,y,r))
    if (!controls.length) return {x,y}
    const candidates=[{x,y}]
    for (const r of controls) candidates.push(
      {x:r.right+gap,y:clamp(anchor.top+(anchor.height-height)/2,innerHeight-height)},
      {x:r.left-width-gap,y:clamp(anchor.top+(anchor.height-height)/2,innerHeight-height)},
      {x:anchor.left+(anchor.width-width)/2,y:clamp(r.bottom+gap,innerHeight-height)},
      {x:anchor.left+(anchor.width-width)/2,y:clamp(r.top-height-gap,innerHeight-height)}
    )
    const cx=anchor.left+anchor.width/2,cy=anchor.top+anchor.height/2
    return candidates.map(point=>({...point,score:Math.hypot(point.x+width/2-cx,point.y+height/2-cy)}))
      .filter(point=>point.x>=10 && point.y>=10 && point.x+width<=innerWidth-10 && point.y+height<=innerHeight-10 &&
        !obstacles.some(r=>collides(point.x,point.y,r)))
      .sort((a,b)=>a.score-b.score)[0] || {x,y}
  }

  const handle = get('header')
  let move
  function endMove() {
    if (!move) return
    const id = move.id
    move = null
    handle.classList.remove('moving')
    if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id)
  }

  handle.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button') || move) return
    event.preventDefault()
    const rect = panel.getBoundingClientRect()
    move = {id:event.pointerId, dx:event.clientX - rect.left, dy:event.clientY - rect.top}
    handle.setPointerCapture(event.pointerId)
    handle.classList.add('moving')
  }
  handle.onpointermove = event => {
    if (move?.id !== event.pointerId) return
    branch.position = {x:event.clientX - move.dx, y:event.clientY - move.dy, width:panel.offsetWidth}
    place()
  }
  handle.onpointerup = handle.onpointercancel = handle.onlostpointercapture = event => {
    if (move?.id === event.pointerId) endMove()
  }
  handle.ondblclick = event => {
    if (!branch || event.target.closest('button')) return
    branch.position = null
    place()
  }

  const clamp = (n, max) => Math.max(10, Math.min(n, max - 10))
  function place() {
    if (!anchor) return
    const box = panel.hidden ? ask : panel
    if (branch?.position) {
      const {x, y, width} = branch.position
      panel.style.width = Math.min(width, innerWidth - 20) + 'px'
      panel.style.maxHeight = ''
      panel.style.left = clamp(x, innerWidth - panel.offsetWidth) + 'px'
      panel.style.top = clamp(y, innerHeight - panel.getBoundingClientRect().height) + 'px'
      return
    }
    // Keep the selected line visible as the conversation grows.
    const space = Math.max(anchor.top, innerHeight - anchor.bottom) - 19
    let side
    if (box === panel) {
      const column = branch.column.getBoundingClientRect()
      const right = column.right + 20
      const available = innerWidth - right - 10
      const left = column.left - 390
      panel.style.width = ''
      if (available >= 280) {
        panel.style.width = Math.min(370, available) + 'px'
        side = right
      } else if (left >= 10 && !document.elementFromPoint(left + 10, innerHeight / 2)?.closest('nav,aside,[role="navigation"]')) {
        side = left
      }
      panel.style.maxHeight = Math.min(460, innerHeight - 20, side === undefined ? Math.max(210, space) : 460) + 'px'
    }
    const { width, height } = box.getBoundingClientRect()
    const below = anchor.bottom + 9
    const fitsBelow = below + height <= innerHeight - 10
    let top = (box === ask && fitsBelow) || anchor.top <= innerHeight - anchor.bottom
      ? below : anchor.top - height - 9
    let x = anchor.left + (anchor.width - width) / 2
    if (side !== undefined) {
      x = side
      top = anchor.top - 48
    }
    if (box === ask) {
      const controls=nearbyControls()
      const vertical=controls.map(r=>({
        r,
        gap:r.top>=anchor.bottom-2?r.top-anchor.bottom:
          r.bottom<=anchor.top+2?anchor.top-r.bottom:Infinity,
        side:r.top>=anchor.bottom-2?'below':r.bottom<=anchor.top+2?'above':null
      })).filter(item=>item.side && item.gap<=180)
        .sort((a,b)=>a.gap-b.gap)[0]
      if (vertical) top=vertical.side==='below'
        ? anchor.top-height-8
        : anchor.bottom+8
      x=clamp(x,innerWidth-width)
      top=clamp(top,innerHeight-height)
      ;({x, y:top} = avoidNativeOverlap(x,top,width,height))
      const collides=(left,upper,r)=>left<r.right+8 && left+width>r.left-8 &&
        upper<r.bottom+8 && upper+height>r.top-8
      const nearby=nearbyControls()
      if (nearby.some(r=>collides(x,top,r))) {
        const horizontalY=clamp(anchor.top+(anchor.height-height)/2,innerHeight-height)
        const horizontal=[
          {x:clamp(anchor.left-width-8,innerWidth-width),y:horizontalY},
          {x:clamp(anchor.right+8,innerWidth-width),y:horizontalY}
        ].sort((a,b)=>nearby.filter(r=>collides(a.x,a.y,r)).length-
          nearby.filter(r=>collides(b.x,b.y,r)).length ||
          Math.abs(a.x+width/2-(anchor.left+anchor.width/2))-
          Math.abs(b.x+width/2-(anchor.left+anchor.width/2)))
        ;({x,y:top}=horizontal[0])
      }
    }
    box.style.top = clamp(top, innerHeight - height) + 'px'
    box.style.left = clamp(x, innerWidth - width) + 'px'
  }

  const horizontal = () => Array.from(log.querySelectorAll('pre,.table-scroll,.katex'))
  function close() {
    if (branch) clearTimeout(markClick)
    replyMarks.clear()
    CSS.highlights.delete('waitwhat-reply')
    endMove()
    clearTimeout(timer)
    clearTimeout(retry)
    if (branch) {
      branch.draft = input.value
      branch.scroll = log.scrollTop
      branch.horizontal = horizontal().map(el=>el.scrollLeft)
      let top = branch
      while (top.parent) top = top.parent
      top.resume = branch === top ? null : branch
      if (top.history.length || top.draft?.trim()) saved.add(top)
      else saved.delete(top)
      mark()
    }
    ask.onclick = null
    panel.hidden = ask.hidden = true
    input.value = ''
    send.disabled = true
    log.replaceChildren()
    get('blockquote').textContent = ''
    branch = anchor = null
    host.remove()
  }

  function mark() {
    for (const item of saved) {
      if (!item.column.isConnected || item.range.collapsed || item.range.toString() !== item.original) saved.delete(item)
    }
    if (!saved.size) CSS.highlights.delete('waitwhat-branch')
    else CSS.highlights.set('waitwhat-branch', new Highlight(...Array.from(saved, item => item.range)))
  }

  let markClick, press
  function reset() {
    clearTimeout(markClick)
    close()
    for (const port of ports) port.disconnect()
    ports.clear()
    saved.clear()
    mark()
  }

  function show(item, rect) {
    close()
    mount()
    branch = item
    get('#back').hidden = !item.parent
    anchor = rect
    get('blockquote').textContent = item.quote
    panel.hidden = false
    refreshMode(item)
    input.value = item.draft || ''
    for (const row of item.history) render(row)
    paint(item)
    sync()
    root.getSelection()?.removeAllRanges()
    getSelection()?.removeAllRanges()
    place()
    input.focus({preventScroll:true})
    log.scrollTop = item.scroll ?? log.scrollHeight
    if (item.horizontal) horizontal().forEach((el,i)=>el.scrollLeft = item.horizontal[i] || 0)
    markReplies(item)
  }

  // DeepSeek message handlers can consume clicks before they bubble to document.
  const deepseek = location.hostname === 'chat.deepseek.com'
  const clickRoot = deepseek ? window : document
  clickRoot.addEventListener('click', event => {
    if (!saved.size || event.target === host || !singleClick(event)) return
    mark()
    for (const item of [...saved].reverse()) {
      if (!item.column.contains(event.target) &&
          !(deepseek && event.target.contains(item.column) && event.target.closest('.ds-markdown'))) continue
      if (deepseek && event.target.closest('[role="button"],[role="link"]')) continue
      const rect = Array.from(item.range.getClientRects()).find(r =>
        event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom + (deepseek ? 4 : 0))
      if (!rect) continue
      // Defer the first click so a second press can select a word normally.
      markClick = setTimeout(() => {
        if (!getSelection()?.isCollapsed || (!deepseek && event.defaultPrevented)) return
        mark()
        if (!saved.has(item)) return
        let active = branch
        while (active?.parent) active = active.parent
        if (active === item) close()
        else show(item.resume || item, rect)
      }, 300)
      return
    }
  }, deepseek)

  const excluded = 'button,textarea,input,nav,aside,header,footer,[role="textbox"],[role="navigation"],[data-user-message-bubble],[data-user-message-copy],[data-message-role="user"],[data-message-author-role="user"],[data-turn="user"]'
  const labels = 'h1,h2,h3,h4,h5,h6,[role="heading"]'
  const doubao = '[data-testid="receive_message"] [data-testid="message_text_content"],[data-testid="receive_message"]'
  const kimi = '.segment-assistant .segment-content,.segment-assistant'
  const qwen = '[class*="qk-markdown"],.qwen-markdown,.custom-qwen-markdown,.response-message-content,.qwen-chat-message-assistant,[class*="answerItem"] [class*="markdown"],[class*="answer-content"],.tongyi-markdown'
  const glm = '.chat-assistant,.conversation-item .markdown,.conversation-item .markdown-body,.markdown-body,.answer-content,.assistant-message,.answer .markdown,.ai-message .markdown'
  const perplexity = '[data-testid="answer"],[data-testid="assistant"],.prose.text-pretty,.prose[class*="prose-invert"],.answer-content'
  const answerRoots = {
    'www.qianwen.com':qwen, 'qianwen.com':qwen, 'tongyi.aliyun.com':qwen, 'chat.qwen.ai':qwen,
    'yuanbao.tencent.com':'.hyc-common-markdown,.hyc-content-markdown,.hyc-content-md,.hyc-content-text,.agent-chat__bubble--ai,.agent-chat__bubble--agent,.agent-chat__bubble .markdown-body',
    'grok.com':'.response-content-markdown,.message-bubble .prose,[data-testid="assistant-message"],.message-bubble .markdown',
    'chatglm.cn':glm, 'www.chatglm.cn':glm,
    'www.perplexity.ai':perplexity, 'perplexity.ai':perplexity,
    'chat.deepseek.com': '.ds-markdown,.ds-message--assistant',
    'www.doubao.com': doubao, 'doubao.com': doubao,
    'www.kimi.com': kimi, 'kimi.com': kimi, 'kimi.moonshot.cn': kimi,
    'gemini.google.com': 'model-response message-content,model-response .markdown,model-response',
    'claude.ai': '.font-claude-response,[data-testid="assistant-message"],[data-is-streaming] .standard-markdown'
  }
  const userRoots = '.qwen-chat-message-user,.question-message,.question-content,[class*="questionItem"],.agent-chat__bubble--human,.agent-chat__bubble--user,.chat-user,.user-message,.message-bubble.bg-surface-l1,[data-testid="query"],[data-testid="user-query"],[data-author="user"],.ds-message--user,[data-testid="send_message"],.segment-user,user-query,user-query-content,[data-testid="user-message"],[data-role="user"]'
  function answerFor(element) {
    if (!element || element.isContentEditable || element.closest(excluded)) return null
    if (location.hostname !== 'chatgpt.com') {
      const selector = answerRoots[location.hostname]
      if (!selector || element.closest(userRoots)) return null
      return element.closest(selector + ',' + assistant + ',[data-turn="assistant"]')
    }
    const turn = element.closest(assistant + ',[data-turn="assistant"]')
    if (turn) return turn

    const scope = element.closest('article,[data-testid^="conversation-turn"],main,[role=main]')
    if (!scope && !location.pathname.includes('/c/')) return null
    // Resolve the closest speaker label, including level-four and wrapped headings.
    for (let body = element; body && body !== (scope || document.body); body = body.parentElement) {
      for (let prev = body.previousElementSibling; prev; prev = prev.previousElementSibling) {
        const headings = prev.matches(labels) ? [prev] : prev.querySelectorAll(labels)
        for (let i = headings.length - 1; i >= 0; i--) {
          const h = headings[i]
          const name = (h.getAttribute('aria-label') || h.textContent).trim()
          if (/^(?:你说|You said|You)\s*[:：]?$/i.test(name)) return null
          if (/^ChatGPT\s*(?:说|said|says)?\s*[:：]?$/i.test(name)) return body
        }
      }
    }
    // Unknown markup: restrict context to the selected prose block.
    return element.closest('.markdown,[data-assistant-markdown],p,li,pre,blockquote,td') || element
  }

  let releasePoint
  function mount() {
    const html = document.documentElement
    const dark = [html,document.body].some(el=>
      el.matches('.dark,.dark-theme,.dark-mode,.theme-dark,[data-theme="dark"],[data-color-mode="dark"],[data-mode="dark"],[data-prefers-color-scheme="dark"]') ||
      getComputedStyle(el).colorScheme === 'dark')
    for (const el of [ask, panel]) el.classList.toggle('dark', dark)
    document.body.append(host)
  }

  function inspect() {
    if (branch || dragging) return
    close()
    const sel = getSelection()
    if (!sel?.rangeCount || sel.isCollapsed) return
    const quote = sel.toString().trim()
    if (!quote) return
    const range = sel.getRangeAt(0).cloneRange()
    const parent = node => node.nodeType === 1 ? node : node.parentElement
    const start = parent(range.startContainer)
    const message = answerFor(start)
    if (!message || message !== answerFor(parent(range.endContainer))) return
    const rects = Array.from(range.getClientRects()).filter(r => r.width && r.height && r.bottom > 0 && r.top < innerHeight)
    anchor = rects.at(-1) || releasePoint
    if (!anchor) return
    mount()
    ask.hidden = false
    ask.onclick = () => {
      const existing = [...saved].find(item => item.range.compareBoundaryPoints(Range.START_TO_START, range) === 0 &&
        item.range.compareBoundaryPoints(Range.END_TO_END, range) === 0)
      if (existing) return show(existing.resume || existing, anchor)
      const prefix = document.createRange()
      prefix.selectNodeContents(message)
      prefix.setEnd(range.startContainer, range.startOffset)
      const offset = prefix.toString().length
      const context = message.textContent.slice(Math.max(0, offset - 480), offset + quote.length + 480)
      const block = start.closest('p,pre,li,blockquote,.markdown')
      const column = block?.contains(range.endContainer) ? block : message
      show({quote, context, history: [], range, original:range.toString(), column}, anchor)
    }
    place()
    retry = setTimeout(() => { if (!ask.hidden) place() }, 220)
  }

  // Children belong to the parent answer, never to the main page's Range registry.
  // A new render replaces the text nodes. Rebuild ranges from UTF-16 offsets.
  const replyMarks = new Map()
  function markReplies(item) {
    for (const child of item.children?.values() || []) {
      if (!child.history.length && !child.draft?.trim()) continue
      const {index,offset,original} = child.source
      const row = log.children[index]
      if (!row || row.textContent.slice(offset,offset+original.length) !== original) continue
      const walker = document.createTreeWalker(row,NodeFilter.SHOW_TEXT)
      const range = new Range()
      let pos = 0
      for (let text; (text=walker.nextNode()); ) {
        const end = pos + text.length
        if (pos <= offset && offset < end) range.setStart(text,offset-pos)
        if (end >= offset+original.length) {
          range.setEnd(text,offset+original.length-pos)
          replyMarks.set(range,child)
          break
        }
        pos = end
      }
    }
    if (replyMarks.size) CSS.highlights.set('waitwhat-reply',new Highlight(...replyMarks.keys()))
  }

  function singleClick(event) {
    return event.isTrusted && event.button === 0 && event.detail === 1 && press &&
      Math.hypot(event.clientX-press.x,event.clientY-press.y) <= 4 &&
      !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey &&
      !event.target.closest('a,button,input,textarea,[contenteditable=true]') && !event.defaultPrevented
  }

  log.addEventListener('click',event=>{
    if (!singleClick(event)) return
    const row = event.target.closest('.assistant')
    if (!row) return
    for (const [range,child] of [...replyMarks].reverse()) {
      if (!row.contains(range.startContainer)) continue
      const hit = Array.from(range.getClientRects()).some(r=>
        event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom)
      if (!hit) continue
      markClick = setTimeout(()=>{
        if (branch === child.parent && root.getSelection()?.isCollapsed && !event.defaultPrevented)
          show(child,anchor)
      },300)
      return
    }
  })

  function inspectReply() {
    if (!branch) return
    ask.hidden = true
    const sel = root.getSelection()
    if (!sel?.rangeCount || sel.isCollapsed) return
    const range = sel.getRangeAt(0).cloneRange()
    const node = range.startContainer
    const row = (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement).closest('.assistant')
    const quote = sel.toString().trim()
    if (!quote || !row || !row.contains(range.endContainer) || !log.contains(row)) return
    const rect = Array.from(range.getClientRects()).filter(r=>r.width && r.height).at(-1)
    if (!rect) return
    const parent = branch
    const index = Array.from(log.children).indexOf(row)
    const prefix = document.createRange()
    prefix.selectNodeContents(row)
    prefix.setEnd(node,range.startOffset)
    const offset = prefix.toString().length
    const key = JSON.stringify([index,offset,quote])
    ask.hidden = false
    ask.style.left = clamp(rect.left,innerWidth-ask.offsetWidth)+'px'
    ask.style.top = clamp(rect.bottom+42 < innerHeight ? rect.bottom+6 : rect.top-40,innerHeight-ask.offsetHeight)+'px'
    ask.onclick = () => {
      const children = parent.children ??= new Map()
      if (!children.has(key)) {
        const context = row.textContent.slice(Math.max(0,offset-480),offset+quote.length+480)
        children.set(key,{parent,quote,context,source:{index,offset,original:range.toString()},history:[],column:parent.column,position:parent.position})
      }
      show(children.get(key),anchor)
    }
  }
  log.addEventListener('pointerup',()=>requestAnimationFrame(inspectReply))
  log.addEventListener('scroll',()=>{ if (branch) ask.hidden = true })
  panel.addEventListener('pointerdown',()=>{ if (branch) ask.hidden = true })
  get('#back').onclick = () => {
    if (branch?.parent) show(branch.parent,anchor)
  }

  function paint(item) {
    if (branch !== item || !item.partial) return
    let row = get('.partial')
    if (!row) {
      row = document.createElement('div')
      row.className = 'partial'
      log.append(row)
    }
    const follow = log.scrollHeight - log.scrollTop - log.clientHeight < 30
    waitWhatFormat.render(row,item.partial)
    item.painted = item.partial
    place()
    if (follow) log.scrollTop = log.scrollHeight
  }

  function receive(item,msg) {
    return new Promise((resolve,reject)=>{
      const port = chrome.runtime.connect({name:'answer'})
      ports.add(port)
      item.stop = () => {
        ports.delete(port)
        port.disconnect()
        resolve({stopped:true,answer:item.partial})
      }
      port.onDisconnect.addListener(()=>{
        ports.delete(port)
        reject(Error('Disconnected'))
      })
      port.onMessage.addListener(({delta,result})=>{
        if (!ports.has(port)) return
        if (delta) {
          item.partial += delta
          if (!item.frame) item.frame = setTimeout(()=>{
            item.frame = null
            paint(item)
          },55)
        } else if (result) {
          ports.delete(port)
          port.disconnect()
          resolve(result)
        }
      })
      port.postMessage(msg)
    })
  }

  function finishPartial(item) {
    clearTimeout(item.frame)
    item.frame = null
    item.partial = ''
    item.painted = ''
  }

  function render({role, text}) {
    const row = document.createElement(role === 'assistant' ? 'div' : 'p')
    row.className = role
    if (role === 'assistant') waitWhatFormat.render(row,text)
    else row.textContent = text
    log.append(row)
  }

  async function refreshMode(item) {
    if (!item || item.pending) return
    try {
      const result = await chrome.runtime.sendMessage({type:'mode'})
      if (item !== branch || item.pending) return
      if (item.provider?.id !== result.id) item.error = ''
      item.provider = result
      sync()
    } catch { get('#notice').textContent = t('请刷新网页以加载新版插件。') }
  }
  window.addEventListener('focus', () => refreshMode(branch))
  chrome.runtime.onMessage.addListener(msg => {
    if (msg.type === 'language') translate(msg.language)
    if (msg.type === 'modeChanged') refreshMode(branch)
  })

  function sync() {
    get('small').textContent = t(branch.provider?.mode || '正在读取设置…')
    get('#notice').textContent = t(branch.pending ? '正在回答…' : branch.error || '')
    quick.hidden = !!branch.history.length || !!input.value
    const stopping = !!branch.pending
    send.classList.toggle('stopping',stopping)
    send.title = t(stopping ? '停止生成' : '发送追问')
    send.setAttribute('aria-label',send.title)
    send.disabled = !stopping && !input.value.trim()
  }

  function add(item, role, text) {
    const row = {role, text, provider:item.provider?.id || 'mock'}
    item.history.push(row)
    if (item !== branch) return
    item.scroll = null
    render(row)
    sync()
    place()
    if (role === 'assistant') {
      const firstLine = log.lastElementChild.getBoundingClientRect().top - log.getBoundingClientRect().top
      log.scrollTop += firstLine
    } else log.scrollTop = log.scrollHeight
  }

  async function submit() {
    const question = input.value.trim()
    const item = branch
    if (!question || !item || item.pending) return
    input.value = ''
    item.draft = ''
    item.pending = true
    item.error = ''
    item.partial = ''
    const id = item.provider?.id || 'mock'
    add(item, 'user', question)
    input.focus({preventScroll:true})
    try {
      const history = item.history.slice(0,-1).filter(row => row.provider === id).slice(-12)
        .map(({role,text}) => ({role,content:text}))
      history.push({role:'user',content:question})
      const result = await receive(item,{type:'ask',id,quote:item.quote,context:item.context,history})
      if (result.id) item.provider = {id:result.id,mode:result.mode}
      if (result.error) {
        item.error = result.error
        throw Error()
      }
      if (id === 'mock' && !result.stopped) {
        await new Promise(resolve=>{
          const delay = setTimeout(resolve,240)
          item.stop = () => {
            clearTimeout(delay)
            result.stopped = true
            resolve()
          }
        })
      }
      if (result.stopped && !result.answer?.trim()) {
        item.error = '已停止生成'
        throw Error()
      }
      if (!item.partial) {
        item.pending = false
        add(item,'assistant',id === 'mock' ? mockReply(item) : result.answer)
      }
    } catch {
      item.error ||= '连接中断，请稍后重试。'
      if (!item.partial.trim()) {
        item.pending = false
        item.history.pop()
        item.draft ||= question
        if (item === branch) {
          get('.partial')?.remove()
          log.lastElementChild?.remove()
          if (!input.value) input.value = item.draft
          sync()
        }
      }
    } finally {
      item.stop = null
      // Commit the same row on completion, stop or transport failure.
      if (item.partial.trim()) {
        item.pending = false
        item.history.push({role:'assistant',text:item.partial,provider:id})
        if (item === branch) {
          if (item.painted !== item.partial || !get('.partial')) paint(item)
          get('.partial').className = 'assistant'
          sync()
          place()
        }
      }
      finishPartial(item)
    }
  }

  quick.onclick = event => {
    if (!event.isTrusted || !event.target.matches('button')) return
    input.value = event.target.textContent
    submit()
  }

  ask.onmousedown = event => event.preventDefault()
  get('#close').onclick = close
  send.onclick = event => {
    if (!event.isTrusted) return
    if (branch?.pending) branch.stop?.()
    else submit()
  }
  input.oninput = () => {
    branch.draft = input.value
    sync()
  }
  root.addEventListener('keydown', event => {
    event.stopPropagation()
    if (!event.isTrusted || event.isComposing || event.keyCode === 229) return
    if (event.key === 'Escape') close()
    if (event.target === input && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  })
  function schedule() {
    clearTimeout(timer)
    if (!branch && !dragging) timer = setTimeout(inspect, 65)
  }
  clickRoot.addEventListener('pointerdown', event => {
    clearTimeout(markClick)
    press = {x:event.clientX,y:event.clientY}
    if (event.target === host) return
    releasePoint = null
    dragging = true
    if (!branch) close()
  }, true)
  window.addEventListener('pointerup', event => {
    if (event.target === host) return
    dragging = false
    releasePoint = new DOMRect(event.clientX, event.clientY, 0, 1)
    schedule()
  }, true)
  document.addEventListener('pointercancel', () => { dragging = false }, true)
  document.addEventListener('selectionchange', () => {
    if (!getSelection()?.isCollapsed) clearTimeout(markClick)
    schedule()
  }, true)
  document.addEventListener('scroll', () => { if (!branch && !ask.hidden) schedule() }, true)
  window.addEventListener('resize', place)
  new ResizeObserver(place).observe(panel)
  window.addEventListener('pagehide', reset)
  window.navigation?.addEventListener('currententrychange', event => {
    const from = new URL(event.from.url)
    if (from.pathname !== location.pathname || (location.hostname !== 'chatgpt.com' &&
      ['chatId','chat_id','conversation_id','conversationId','session_id','sessionId','threadId','thread_id'].some(key=>
        from.searchParams.get(key) !== new URL(location.href).searchParams.get(key)))) reset()
  })
})()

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
      #ask { width:auto; height:34px; font-weight:500; gap:6px; padding:0 13px }
      section { display:flex; flex-direction:column; border-radius:20px; padding:12px;
        width:min(370px,100vw - 20px); max-height:min(460px,100vh - 20px) }
      header { display:flex; align-items:center; gap:8px; padding-left:5px; flex:none }
      strong { font-weight:600 }
      small { color:var(--sub); font-size:12px }
      #close { margin-left:auto }
      blockquote { margin:8px 5px 12px; padding-left:10px; color:var(--sub); border-left:3px solid var(--line);
        overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:none }
      #log { overflow:auto; overscroll-behavior:contain; scrollbar-width:thin }
      p { white-space:pre-wrap; overflow-wrap:anywhere; margin:0 5px 14px }
      .user { margin-left:auto; background:var(--soft); padding:7px 12px; border-radius:16px;
        max-width:86%; width:fit-content }
      footer { border:1px solid var(--line); border-radius:20px; display:flex; align-items:end; padding:6px; gap:6px }
      footer:focus-within { border-color:var(--sub) }
      textarea { font:inherit; resize:none; color:inherit; background:none; border:0; outline:none;
        flex:1; min-width:0; padding:4px 7px; max-height:100px; field-sizing:content; overscroll-behavior:contain }
      #send { background:var(--ink); color:var(--bg) }
      #send:disabled { opacity:.3; cursor:default }
      svg { width:17px; height:17px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round }
    </style>
    <button id="ask" hidden><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 1-11 7.5L4 20l1.4-4.7A8 8 0 1 1 20 11Z"/></svg>追问</button>
    <section role="dialog" aria-label="支线追问" hidden>
      <header><strong>追问</strong><small>模拟回答</small>
        <button id="close" aria-label="关闭追问"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </header>
      <blockquote></blockquote>
      <div id="log" role="log"></div>
      <footer><textarea rows="1" aria-label="问题" placeholder="想问些什么？"></textarea>
        <button id="send" disabled aria-label="发送追问"><svg viewBox="0 0 24 24"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button>
      </footer>
    </section>`
  const get = selector => root.querySelector(selector)
  const ask = get('#ask'), panel = get('section'), input = get('textarea')
  const log = get('#log'), send = get('#send')
  const assistant = '[data-message-author-role="assistant"],[data-message-role="assistant"],[data-assistant-markdown-root]'
  let branch, anchor, timer, pending, dragging = false

  function place() {
    if (!anchor) return
    const box = panel.hidden ? ask : panel
    // Keep the selected line visible as the conversation grows.
    const space = Math.max(anchor.top, innerHeight - anchor.bottom) - 19
    if (box === panel) {
      panel.style.maxHeight = Math.min(460, innerHeight - 20, Math.max(190, space)) + 'px'
    }
    const { width, height } = box.getBoundingClientRect()
    const clamp = (n, max) => Math.max(10, Math.min(n, max - 10))
    const below = anchor.bottom + 9
    const fitsBelow = below + height <= innerHeight - 10
    const top = (box === ask && fitsBelow) || anchor.top <= innerHeight - anchor.bottom
      ? below : anchor.top - height - 9
    box.style.top = clamp(top, innerHeight - height) + 'px'
    box.style.left = clamp(anchor.left + (anchor.width - width) / 2, innerWidth - width) + 'px'
  }

  function close() {
    clearTimeout(timer)
    clearTimeout(pending)
    pending = null
    ask.onclick = null
    panel.hidden = ask.hidden = true
    input.value = ''
    send.disabled = true
    log.replaceChildren()
    get('blockquote').textContent = ''
    branch = anchor = null
    host.remove()
  }

  const excluded = 'button,textarea,input,nav,aside,header,footer,[role="textbox"],[role="navigation"],[data-user-message-bubble],[data-user-message-copy],[data-message-role="user"],[data-message-author-role="user"],[data-turn="user"]'
  const labels = 'h1,h2,h3,h4,h5,h6,[role="heading"]'
  function answerFor(element) {
    if (!element || element.isContentEditable || element.closest(excluded)) return null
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
    const html = document.documentElement
    const dark = html.classList.contains('dark') || getComputedStyle(html).colorScheme === 'dark'
    for (const el of [ask, panel]) el.classList.toggle('dark', dark)
    document.body.append(host)
    ask.hidden = false
    ask.onclick = () => {
      const prefix = document.createRange()
      prefix.selectNodeContents(message)
      prefix.setEnd(range.startContainer, range.startOffset)
      const offset = prefix.toString().length
      const context = message.textContent.slice(Math.max(0, offset - 480), offset + quote.length + 480)
      branch = { quote, context, history: [] }
      get('blockquote').textContent = quote
      ask.hidden = true
      panel.hidden = false
      sel.removeAllRanges()
      place()
      input.focus({preventScroll:true})
    }
    place()
  }

  function add(role, text) {
    branch.history.push({role, text})
    const row = document.createElement('p')
    row.className = role
    row.textContent = text
    log.append(row)
    place()
    log.scrollTop = log.scrollHeight
  }

  function submit() {
    const question = input.value.trim()
    if (!question || pending || !branch) return
    input.value = ''
    send.disabled = true
    add('user', question)
    input.focus({preventScroll:true})
    pending = setTimeout(() => {
      pending = null
      add('assistant', mockReply(branch))
      send.disabled = !input.value.trim()
    }, 240)
  }

  ask.onmousedown = event => event.preventDefault()
  get('#close').onclick = close
  send.onclick = submit
  input.oninput = () => { send.disabled = !!pending || !input.value.trim() }
  root.addEventListener('keydown', event => {
    event.stopPropagation()
    if (event.isComposing || event.keyCode === 229) return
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
  document.addEventListener('pointerdown', event => {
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
  document.addEventListener('selectionchange', schedule, true)
  document.addEventListener('scroll', () => { if (!branch && !ask.hidden) schedule() }, true)
  window.addEventListener('resize', place)
  new ResizeObserver(place).observe(panel)
  window.addEventListener('pagehide', close)
  window.navigation?.addEventListener('currententrychange', event => {
    if (new URL(event.from.url).pathname !== location.pathname) close()
  })
})()

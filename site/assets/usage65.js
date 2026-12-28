;(() => {
  if (window !== window.top || window.tbUsage65 || !/^https?:$/.test(location.protocol)) return

  const path = document.currentScript?.dataset.endpoint || ''
  const endpoint = /^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\/?$/.test(path) ? location.origin + path : ''
  const code = document.currentScript?.dataset.goatcounter || ''
  const route = location.pathname.replace(/\/index\.html$/, '/')
  const hosted = !path && location.origin === 'https://treebeauty.lumispring.org' &&
    ['/', '/editor/', '/help/', '/examples/', '/cite/'].includes(route) &&
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(code)
  const consent = hosted ? 'goatcounter:' + code : endpoint ? 'send:' + path : 'local'
  const preference = 'treebeauty.usage65.enabled'
  const totals = 'treebeauty.usage65.counts'
  const keepTotals = 'treebeauty.usage65.keep'
  const formats = ['pdf', 'svg', 'eps', 'png']
  let activeEditor = false
  let dialog, enabled, clear, message, notice, keep, stopped = false
  function privacySignal() {
    return navigator.globalPrivacyControl === true ||
      [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => v === '1' || v === 1 || v === 'yes')
  }
  function counting() {
    if (stopped || privacySignal()) return false
    const choice = localStorage.getItem(preference)
    if (choice === consent) return true
    // Older builds removed the preference on withdrawal, leaving local totals behind.
    return hosted && (choice === 'seen:' + consent ||
      (choice === null && localStorage.getItem(totals) === null))
  }
  function remember() {
    return !hosted || localStorage.getItem(keepTotals) === 'yes'
  }
  function setCounting(on) {
    stopped = !on
    if (notice) notice.hidden = true
    try {
      localStorage.setItem(preference, on ? consent : 'off')
      if (dialog) refresh(on ? 'Counting starts with the next page load or action.' : 'Counting is off.')
    } catch {
      stopped = true
      openSettings()
      message.textContent = 'Counting is off on this page. Your browser could not save this choice.'
    }
  }
  function counts() {
    const raw = localStorage.getItem(totals)
    let data
    try { data = JSON.parse(raw) } catch { data = null }
    const result = {}
    for (const key of ['page', 'editor', 'import', ...formats]) {
      const n = data?.[key]
      result[key] = Number.isSafeInteger(n) && n > 0 ? n : 0
    }
    return result
  }
  function share(event, format) {
    // The editor open already contributes a page view at /editor/.
    if (event === 'editor') return
    const url = new URL('https://' + code + '.goatcounter.com/count')
    if (event === 'page') {
      url.searchParams.set('p', route)
    } else {
      url.searchParams.set('p', event === 'export' ? 'export-' + format : event)
      url.searchParams.set('e', '1')
      // Only action totals should bypass GoatCounter's per-path session deduplication.
      if (event === 'import' || event === 'export') url.searchParams.set('ns', 'true')
    }
    fetch(url.href, {
      method:'GET', mode:'cors', credentials:'omit', referrerPolicy:'no-referrer',
      redirect:'error', cache:'no-store', keepalive:true
    }).catch(() => {})
  }
  function record(event, format) {
    try {
      if (!counting() || (hosted && !notice)) return
      if (hosted && route === '/editor/' && !activeEditor &&
          ['edit', 'import', 'export'].includes(event)) {
        share('active-editor')
        activeEditor = true
      }
      if (event === 'edit') return
      if (remember()) {
        const data = counts(), key = format || event
        if (data[key] < Number.MAX_SAFE_INTEGER) data[key]++
        localStorage.setItem(totals, JSON.stringify(data))
        if (dialog?.open) refresh()
      }
      if (hosted) {
        // The dashboard sums distinct paths. Share one common event across all five pages.
        if (event === 'page') share('site-visitor')
        share(event, format)
      } else if (endpoint) {
        fetch(endpoint, {
          method: 'POST', mode: 'same-origin', credentials: 'omit', referrerPolicy: 'no-referrer',
          redirect: 'error', cache: 'no-store', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({event, format})
        }).catch(() => {})
      }
    } catch { /* Storage and network failures must not interrupt an edit or export. */ }
  }
  window.tbUsage65 = (event, format) => {
    if (event === 'edit' && format === undefined && hosted && !activeEditor) record('edit')
    if (event === 'import' && format === undefined) record('import')
    if (event === 'export' && typeof format === 'string' && formats.includes(format.toLowerCase())) {
      record('export', format.toLowerCase())
    }
  }

  function refresh(status = '') {
    try {
      const blocked = privacySignal()
      enabled.disabled = blocked
      enabled.checked = counting()
      if (keep) {
        keep.checked = remember()
        keep.disabled = !enabled.checked
      }
      const data = counts()
      data.export = formats.reduce((n, key) => n + data[key], 0)
      for (const field of dialog.querySelectorAll('[data-count65]')) {
        field.textContent = data[field.dataset.count65].toLocaleString('en-US')
      }
      clear.disabled = !Object.values(data).some(Boolean)
      message.textContent = blocked ? 'Your browser privacy settings block usage counting.' : status
    } catch {
      enabled.checked = false
      enabled.disabled = clear.disabled = true
      if (keep) keep.disabled = true
      message.textContent = 'Usage counting is off. Browser storage is unavailable.'
    }
  }

  function openSettings() {
    if (!dialog) {
      dialog = document.createElement('dialog')
      dialog.id = 'usageDialog65'
      dialog.setAttribute('aria-labelledby', 'usageTitle65')
      dialog.innerHTML = `
        <h2 id="usageTitle65">Usage settings</h2>
        <label><input id="usageEnabled65" type="checkbox" aria-describedby="usagePolicy65"><span id="usageLabel65"></span></label>
        <p id="usagePolicy65"></p>
        <h3>This browser only</h3>
        <dl>
          <dt>Page views</dt><dd data-count65="page"></dd>
          <dt>Editor opens</dt><dd data-count65="editor"></dd>
          <dt>Imports</dt><dd data-count65="import"></dd>
          <dt>Exports</dt><dd data-count65="export"></dd>
        </dl>
        <div class="formats65">
          <span>PDF <b data-count65="pdf"></b></span><span>SVG <b data-count65="svg"></b></span>
          <span>EPS <b data-count65="eps"></b></span><span>PNG <b data-count65="png"></b></span>
        </div>
        <p id="usageStatus65" role="status"></p>
        <div class="actions65">
          <button type="button" id="usageClear65">Clear local counts</button>
          <button type="button" id="usageDone65">Done</button>
        </div>`
      document.body.append(dialog)
      dialog.querySelector('#usageLabel65').textContent = hosted
        ? 'Share usage with TreeBeauty via GoatCounter'
        : endpoint
        ? 'Count usage and share events with this site'
        : 'Count usage in this browser'
      dialog.querySelector('#usagePolicy65').textContent = hosted
        ? 'On by default on treebeauty.lumispring.org. GoatCounter estimates visits using your IP address and browser information. We count page visits, imports and export formats. Your first import, edit or figure download request also counts as editor use. No tree, file name or project content is sent. Turning this off stops future events in this browser. Clearing local counts leaves shared totals unchanged.'
        : endpoint
        ? 'When enabled, event types and export formats are also sent to this site. No visitor IDs or project details are included. The server can see your IP address.'
        : 'Counts stay in this browser. No usage data is sent to the site.'
      enabled = dialog.querySelector('#usageEnabled65')
      clear = dialog.querySelector('#usageClear65')
      message = dialog.querySelector('#usageStatus65')
      enabled.onchange = () => setCounting(enabled.checked && !privacySignal())
      if (hosted) {
        const label = document.createElement('label')
        label.innerHTML = '<input id="usageKeep65" type="checkbox"> Save counts in this browser'
        dialog.querySelector('h3').after(label)
        keep = label.firstChild
        keep.onchange = () => {
          try {
            if (keep.checked && counting()) {
              if (!localStorage.getItem(preference)) localStorage.setItem(preference, 'seen:' + consent)
              localStorage.setItem(keepTotals, 'yes')
            } else localStorage.removeItem(keepTotals)
            refresh()
          } catch { refresh('Could not save your preference.') }
        }
      }
      clear.onclick = () => {
        try {
          // Keep a legacy opt-out when removing its only remaining evidence.
          if (hosted && !localStorage.getItem(preference) && localStorage.getItem(totals) !== null) {
            localStorage.setItem(preference, 'off')
          }
          localStorage.removeItem(totals)
          refresh('Local counts cleared.')
        } catch { refresh('Could not clear local counts.') }
      }
      dialog.querySelector('#usageDone65').onclick = () => dialog.close()
    }
    refresh()
    if (!dialog.open) dialog.showModal()
  }

  function showNotice() {
    notice = document.createElement('section')
    notice.id = 'usageNotice65'
    notice.setAttribute('aria-label', 'Site analytics')
    notice.hidden = true
    notice.innerHTML = `
      <strong>Site analytics are on</strong>
      <p>GoatCounter uses your IP address and browser information to estimate visits. We count editor use, imports and export formats without sending file names or contents.</p>
      <div><button id="usageStop65" type="button">Turn off</button>
      <button id="usageDetails65" type="button">Usage settings</button></div>
      <button id="usageDismiss65" type="button" aria-label="Dismiss analytics notice">×</button>`
    notice.querySelector('#usageStop65').onclick = () => setCounting(false)
    notice.querySelector('#usageDetails65').onclick = openSettings
    notice.querySelector('#usageDismiss65').onclick = () => {
      notice.hidden = true
      try {
        if (counting() && !localStorage.getItem(preference)) localStorage.setItem(preference, 'seen:' + consent)
      } catch { /* Leave the notice dismissed on this page only. */ }
    }
    document.body.append(notice)
    try { notice.hidden = !counting() || localStorage.getItem(preference) !== null } catch {}
  }

  function mount() {
    const editor = document.querySelector('#end91 [data-doc="privacy"]')
    const privacy = editor || document.querySelector('footer a[href$="#privacy"], nav[aria-label="Help topics"] a[href="#privacy"]')
    if (!privacy) return
    const style = document.createElement('style')
    style.textContent = `
      footer #usage65{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
      nav[aria-label="Help topics"] #usage65{font:inherit;text-align:left;padding:6px 10px;border:none;background:transparent;color:inherit;cursor:pointer}
      #usage65:hover{text-decoration:underline}
      footer.usage-links{display:flex;gap:14px;align-items:center;margin-bottom:32px}
      #usageDialog65{--accent65:#006a53;--line65:#d7e5df;--muted65:#4b665f;box-sizing:border-box;width:min(400px,94vw);max-height:90vh;overflow:auto;margin:auto;padding:22px;border:1px solid var(--line65);border-radius:16px;background:white;color:#14332f;font:14px/1.5 system-ui,sans-serif}
      .graphite56 #usageDialog65{--accent65:#77e3c2;--line65:#50555c;--muted65:#bec4cb;background:#303236;color:#f1f3f5}
      #usageDialog65::backdrop{background:rgba(10,25,24,.4)}
      #usageDialog65 h2{color:inherit;font:bold 20px/1.25 system-ui;margin:0 0 16px}
      #usageDialog65 label{display:flex;align-items:center;gap:8px;color:inherit;font:inherit;font-weight:600;cursor:pointer}
      #usageEnabled65,#usageKeep65{margin:0;width:18px;height:18px;accent-color:#007d60}
      #usageNotice65{position:fixed;z-index:10001;bottom:calc(44px + env(safe-area-inset-bottom));left:16px;box-sizing:border-box;width:min(385px,calc(100vw - 32px));max-height:65vh;overflow:auto;background:white;color:#193833;border:1px solid #cbded9;border-radius:14px;padding:16px;box-shadow:0 6px 24px #16392f24;font:14px/1.45 system-ui,sans-serif;text-align:left}
      #usageNotice65[hidden]{display:none!important}
      #usageNotice65 strong{font:650 15px/1.4 system-ui,sans-serif;color:inherit}
      #usageNotice65 p{color:inherit;font:inherit;margin:6px 0 12px}
      #usageNotice65 div{display:flex;flex-wrap:wrap;gap:8px}
      #usageNotice65 button{cursor:pointer;border:1px solid #bed5ce;background:transparent;color:inherit;border-radius:8px;padding:6px 12px;font:600 13px/1.4 system-ui,sans-serif}
      #usageNotice65 button:hover{background:#80bfa02b}
      #usageNotice65 #usageStop65{background:#006b54;border-color:#006b54;color:white}
      #usageNotice65 #usageDismiss65{position:absolute;right:6px;top:6px;font-size:20px;line-height:1;padding:8px;border:0}
      .graphite56 #usageNotice65{background:#303236;color:#f1f3f5;border-color:#647078}
      #usageDialog65 p{color:var(--muted65);font:inherit;font-size:13px;margin:6px 0}
      #usageDialog65 h3{color:var(--muted65);font:bold 13px/1.4 system-ui;margin:18px 0 8px;padding-top:14px;border-top:1px solid var(--line65)}
      #usageDialog65 dl{display:grid;grid-template-columns:1fr auto;gap:5px;margin:0}
      #usageDialog65 dd{font-weight:600;text-align:right;font-variant-numeric:tabular-nums;margin:0}
      #usageDialog65 .formats65,#usageDialog65 .actions65{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px}
      #usageDialog65 .formats65{font-size:13px;color:var(--muted65);margin:8px 0 14px}
      #usageDialog65 .actions65{margin-top:16px}
      #usageDialog65 button{padding:7px 12px;border:1px solid var(--line65);border-radius:8px;color:inherit;background:transparent;font:inherit;cursor:pointer}
      #usageDialog65 button:disabled{opacity:.55;cursor:default}
      #usageDialog65 #usageDone65{background:#00775b;border-color:#00775b;color:white;font-weight:600}
      #usageDialog65 button:enabled:hover{border-color:var(--accent65)}
    `
    document.head.append(style)
    const button = document.createElement('button')
    button.id = 'usage65'
    button.type = 'button'
    button.setAttribute('aria-haspopup', 'dialog')
    button.textContent = 'Usage'
    button.onclick = openSettings
    privacy.after(button)
    if (hosted) showNotice()
    window.addEventListener('storage', event => {
      if (event.key === preference) {
        stopped = event.newValue === 'off'
        if (notice) notice.hidden = true
      }
      if (dialog?.open) refresh()
    })
    record('page')
    if (editor) record('editor')
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true})
  else mount()
})()

window.__ModuleLoader__.load({
  id: '@local/dsh-drawio-preview',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useMemo, useState, useEffect, useRef } = React

    const NS = 'dshDrawioPreview'
    const RENDERER_ID = '@local/dsh-drawio-preview/drawio'
    const VIEWER_BASE = 'https://viewer.diagrams.net/'
    const VIEWER_SCRIPT_URL = 'https://viewer.diagrams.net/js/viewer-static.min.js'
    const MAX_VIEWER_URL_LENGTH = 1500000

    const zh = {
      title: 'draw.io 预览',
      iframeTitle: 'draw.io 图表预览',
      loading: '正在渲染 draw.io 图表…',
      openWindow: '在新窗口打开 viewer ↗',
      openWindowTitle: '在独立的 draw.io 查看器窗口打开这张图',
      timeoutTitle: 'draw.io 查看器加载超时',
      timeoutBody: '侧边栏预览需要联网加载 viewer.diagrams.net。请检查网络后重试，或点击右下角在新窗口打开查看器。',
      viewerErrorTitle: 'draw.io 查看器未能加载',
      viewerErrorBody: '查看器脚本加载失败或渲染出错。请检查网络连接（viewer.diagrams.net）后重试，或点击右下角在新窗口打开查看器。',
      retry: '重试',
      decodeTitle: '无法读取 .drawio 文件',
      decodeBody: '文件不是有效的 UTF-8 文本，无法生成图表预览。',
      invalidTitle: '无法解析这个 .drawio 文件',
      invalidBody: '文件内容不是有效的 draw.io XML。你可以在预览工具栏的查看器菜单中切换到纯文本，检查文件内容。',
      encodeTitle: '生成 draw.io 预览失败',
      encodeBody: '生成预览内容时出错。请尝试点击预览工具栏的重新加载，或切换到纯文本。',
    }

    const en = {
      title: 'draw.io preview',
      iframeTitle: 'draw.io diagram preview',
      loading: 'Rendering draw.io diagram…',
      openWindow: 'Open viewer in new window ↗',
      openWindowTitle: 'Open this diagram in a separate draw.io viewer window',
      timeoutTitle: 'draw.io viewer is taking too long',
      timeoutBody: 'The sidebar preview needs to load viewer.diagrams.net over the network. Check your connection and retry, or open the viewer in a new window below.',
      viewerErrorTitle: 'draw.io viewer could not load',
      viewerErrorBody: 'The viewer script failed to load or render. Check your connection to viewer.diagrams.net and retry, or open the viewer in a new window below.',
      retry: 'Retry',
      decodeTitle: 'Cannot read this .drawio file',
      decodeBody: 'The file is not valid UTF-8 text, so a diagram preview cannot be created.',
      invalidTitle: 'Cannot parse this .drawio file',
      invalidBody: 'The file is not valid draw.io XML. Use the viewer menu in the preview toolbar to switch to plain text and inspect it.',
      encodeTitle: 'Could not create the draw.io preview',
      encodeBody: 'Building the preview content failed. Reload the preview from the toolbar, or switch to plain text.',
    }

    const CSS = `
      .dsh-drawio-preview {
        position: relative;
        box-sizing: border-box;
        width: 100%;
        height: 100%;
        min-height: 0;
        padding: 10px;
        overflow: hidden;
        color: var(--dsw-alias-label-secondary);
        font-family: var(--dsw-font-family, sans-serif);
        font-size: var(--dsh-content-font-size-secondary, 13px);
        line-height: 1.6;
        white-space: normal;
        background: var(--dsw-alias-bg-document-preview, transparent);
      }
      .dsh-drawio-preview__frame-wrap {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 0;
        overflow: hidden;
        border-radius: 12px;
        background: #ffffff;
        box-shadow: 0 0 0 0.5px var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.25));
      }
      .dsh-drawio-preview__frame {
        display: block;
        width: 100%;
        height: 100%;
        border: 0;
        background: #ffffff;
      }
      .dsh-drawio-preview__loading {
        position: absolute;
        z-index: 1;
        inset: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        padding: 24px;
        color: var(--dsw-alias-label-secondary);
        text-align: center;
        background: var(--dsw-alias-bg-document-preview, var(--dsw-alias-bg-layer-1, #ffffff));
      }
      .dsh-drawio-preview__spinner {
        width: 20px;
        height: 20px;
        box-sizing: border-box;
        border: 2px solid var(--dsw-alias-border-l2, #cbd5e1);
        border-top-color: var(--dsw-alias-brand-primary, #247bbf);
        border-radius: 50%;
        animation: dsh-drawio-preview-spin 0.8s linear infinite;
      }
      @keyframes dsh-drawio-preview-spin {
        to { transform: rotate(360deg); }
      }
      @media (prefers-reduced-motion: reduce) {
        .dsh-drawio-preview__spinner { animation: none; }
      }
      .dsh-drawio-preview__status {
        display: flex;
        flex-direction: column;
        gap: 8px;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 100%;
        height: 100%;
        padding: 24px;
        text-align: center;
      }
      .dsh-drawio-preview__error-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        margin-bottom: 4px;
        border: 1.5px solid var(--dsw-alias-border-l2, #cbd5e1);
        border-radius: 50%;
        color: var(--dsw-alias-label-secondary);
        font-size: 16px;
        font-weight: 600;
        line-height: 1;
      }
      .dsh-drawio-preview__error-title {
        margin: 0;
        color: var(--dsw-alias-label-primary);
        font-size: 14px;
        font-weight: 600;
      }
      .dsh-drawio-preview__error-body {
        max-width: 360px;
        margin: 0;
        color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
        font-size: 12px;
      }
      .dsh-drawio-preview__retry {
        height: 28px;
        padding: 0 13px;
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 12px;
        background: transparent;
        border: 0.5px solid var(--dsw-alias-border-l2, #cbd5e1);
        border-radius: 6px;
        cursor: pointer;
      }
      .dsh-drawio-preview__retry:hover,
      .dsh-drawio-preview__retry:focus-visible {
        background: var(--dsw-alias-interactive-bg-hover, transparent);
      }
      .dsh-drawio-preview__open {
        position: absolute;
        right: 20px;
        bottom: 20px;
        z-index: 2;
        padding: 4px 9px;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        line-height: 16px;
        text-decoration: none;
        background: var(--dsw-alias-bg-layer-2, #ffffff);
        border: 0.5px solid var(--dsw-alias-border-l2, #cbd5e1);
        border-radius: 6px;
        opacity: 0.82;
      }
      .dsh-drawio-preview__open:hover,
      .dsh-drawio-preview__open:focus-visible {
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-layer-2, #ffffff));
        opacity: 1;
      }
    `

    function failure(kind) {
      const error = new Error(kind)
      error.previewFailure = kind
      return error
    }

    function normalizeDrawioXml(text) {
      const source = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text
      if (source.trim() === '') throw failure('invalid')
      let document
      try {
        document = new DOMParser().parseFromString(source, 'application/xml')
      } catch {
        throw failure('invalid')
      }
      if (document.getElementsByTagName('parsererror').length > 0) throw failure('invalid')
      const root = document.documentElement
      if (!root) throw failure('invalid')
      if (root.localName === 'mxGraphModel') {
        const declaration = source.match(/^\s*<\?xml[^>]*\?>/)
        const body = declaration ? source.slice(declaration[0].length) : source
        return '<mxfile><diagram id="drawio-preview" name="Preview">' + body + '</diagram></mxfile>'
      }
      if (root.localName !== 'mxfile') throw failure('invalid')
      return source
    }

    function bytesToBase64(bytes) {
      let binary = ''
      const chunk = 0x8000
      for (let offset = 0; offset < bytes.length; offset += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + chunk))
      }
      return btoa(binary)
    }

    let viewerWarmup = null
    let viewerWarmed = false

    function warmViewer() {
      if (viewerWarmed) return Promise.resolve(true)
      if (viewerWarmup !== null) return viewerWarmup
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 20000)
      const pending = fetch(VIEWER_SCRIPT_URL, {
        mode: 'cors',
        credentials: 'omit',
        cache: 'default',
        referrerPolicy: 'no-referrer',
        signal: controller.signal,
      }).then(response => {
        if (!response.ok) throw new Error('viewer script HTTP ' + response.status)
        return response.text()
      }).then(() => {
        viewerWarmed = true
        viewerWarmup = null
        return true
      }).finally(() => clearTimeout(timer))
      viewerWarmup = pending
      pending.catch(() => {
        if (viewerWarmup === pending) viewerWarmup = null
      })
      return pending
    }

    function warmViewerAtMost(waitMs) {
      const warm = warmViewer().catch(() => false)
      let timer
      return Promise.race([
        warm,
        new Promise(resolve => { timer = setTimeout(() => resolve(false), waitMs) }),
      ]).finally(() => clearTimeout(timer))
    }

    function htmlAttribute(value) {
      return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    }

    function viewerDocumentFor(xml) {
      const config = {
        highlight: '#0000ff',
        nav: true,
        resize: true,
        toolbar: 'zoom layers pages lightbox',
        edit: '_blank',
        'dark-mode': 'light',
        xml,
      }
      const bridge = '<script>(function () {'
        + 'var status = "pending";'
        + 'function notify(kind) {'
        + 'if (status !== "pending" && status !== kind) return;'
        + 'status = kind;'
        + 'parent.postMessage({ source: "dsh-drawio-preview", kind: kind }, "*");'
        + '}'
        + 'function rendered() {'
        + 'var host = document.querySelector(".mxgraph");'
        + 'if (!host) return false;'
        + 'var svgs = host.querySelectorAll("svg");'
        + 'for (var i = 0; i < svgs.length; i++) { if (svgs[i].childElementCount > 0) return true; }'
        + 'return false;'
        + '}'
        + 'window.addEventListener("error", function (event) {'
        + 'if (status !== "pending") return;'
        + 'var target = event && event.target;'
        + 'if ((target && target.id === "dsh-drawio-viewer-script") || (event && event.message && (!target || target === window))) notify("error");'
        + '}, true);'
        + 'window.addEventListener("unhandledrejection", function () { notify("error"); });'
        + 'window.addEventListener("message", function (event) {'
        + 'if (event.source !== parent) return;'
        + 'var data = event.data;'
        + 'if (data && data.source === "dsh-drawio-preview-parent" && data.kind === "probe" && status !== "pending") {'
        + 'parent.postMessage({ source: "dsh-drawio-preview", kind: status }, "*");'
        + '}'
        + '});'
        + 'if (rendered()) { notify("ready"); return; }'
        + 'var observer = new MutationObserver(function () {'
        + 'if (rendered()) { observer.disconnect(); notify("ready"); }'
        + '});'
        + 'observer.observe(document.documentElement, { childList: true, subtree: true });'
        + '})();</script>'
      return '<!doctype html><html><head><meta charset="utf-8">'
        + '<meta name="viewport" content="width=device-width, initial-scale=1">'
        + '<style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#fff}'
        + '.mxgraph{box-sizing:border-box;width:100%;height:100%;overflow:auto;padding:8px}'
        + '.geDiagramContainer{width:100%;height:100%}</style></head><body>'
        + '<div class="mxgraph" style="max-width:100%;border:1px solid transparent;" data-mxgraph="'
        + htmlAttribute(JSON.stringify(config)) + '"></div>'
        + bridge
        + '<script id="dsh-drawio-viewer-script" src="' + VIEWER_SCRIPT_URL + '"></script></body></html>'
    }

    async function deflateRaw(input) {
      if (typeof CompressionStream !== 'function') throw failure('unsupported')
      let stream
      try {
        stream = new CompressionStream('deflate-raw')
      } catch {
        throw failure('unsupported')
      }
      const output = new Response(stream.readable).arrayBuffer()
      const writer = stream.writable.getWriter()
      await writer.write(input)
      await writer.close()
      return new Uint8Array(await output)
    }

    async function viewerUrlFor(xml) {
      const uriEncodedXml = encodeURIComponent(xml)
      const compressed = await deflateRaw(new TextEncoder().encode(uriEncodedXml))
      const url = VIEWER_BASE + '?lightbox=1&nav=1&edit=_blank#R' + encodeURIComponent(bytesToBase64(compressed))
      if (url.length > MAX_VIEWER_URL_LENGTH) throw failure('too-large')
      return url
    }

    function errorCopy(kind, t) {
      if (kind === 'decode') return { title: t('decodeTitle'), body: t('decodeBody') }
      if (kind === 'invalid') return { title: t('invalidTitle'), body: t('invalidBody') }
      return { title: t('encodeTitle'), body: t('encodeBody') }
    }

    function DrawioPreview(props) {
      const { content, t } = props
      const [loaded, setLoaded] = useState(false)
      const [failure, setFailure] = useState(null)
      const [attempt, setAttempt] = useState(0)
      const [state, setState] = useState({ status: 'loading' })
      const frameRef = useRef(null)

      const xml = useMemo(() => {
        if (!content || content.kind !== 'bytes') return { status: 'waiting' }
        try {
          const text = new TextDecoder('utf-8', { fatal: true }).decode(content.data)
          return { status: 'ready', text: normalizeDrawioXml(text) }
        } catch (error) {
          return { status: 'error', reason: error && error.previewFailure ? error.previewFailure : 'decode' }
        }
      }, [content])

      useEffect(() => {
        let cancelled = false
        setLoaded(false)
        setFailure(null)
        if (xml.status === 'waiting') {
          setState({ status: 'loading' })
          return undefined
        }
        if (xml.status === 'error') {
          setState({ status: 'error', reason: xml.reason })
          return undefined
        }
        setState({ status: 'loading' })
        warmViewerAtMost(1000).then(() => {
          if (cancelled) return
          try {
            setState({ status: 'ready', document: viewerDocumentFor(xml.text), link: null })
          } catch (error) {
            if (typeof console !== 'undefined') console.warn('[drawio-preview]', error)
            setState({ status: 'error', reason: 'encode' })
          }
        }).catch(error => {
          if (cancelled) return
          if (typeof console !== 'undefined') console.warn('[drawio-preview]', error)
          setState({ status: 'error', reason: 'encode' })
        })
        return () => { cancelled = true }
      }, [xml])

      useEffect(() => {
        if (state.status !== 'ready') return undefined
        let cancelled = false
        let idleId
        let timer
        const buildLink = () => {
          viewerUrlFor(xml.text).then(link => {
            if (cancelled) return
            setState(previous => previous.status === 'ready' && previous.document === state.document
              ? { ...previous, link }
              : previous)
          }).catch(() => {})
        }
        if (typeof requestIdleCallback === 'function') idleId = requestIdleCallback(buildLink, { timeout: 2000 })
        else timer = setTimeout(buildLink, 400)
        return () => {
          cancelled = true
          if (idleId !== undefined) cancelIdleCallback(idleId)
          if (timer !== undefined) clearTimeout(timer)
        }
      }, [state.status, state.document, xml.text])

      useEffect(() => {
        if (state.status !== 'ready') return undefined
        const onMessage = event => {
          const frame = frameRef.current
          if (!frame || event.source !== frame.contentWindow) return
          if (event.origin !== 'null') return
          const data = event.data
          if (!data || data.source !== 'dsh-drawio-preview') return
          if (data.kind === 'ready') {
            setFailure(null)
            setLoaded(true)
          } else if (data.kind === 'error') {
            setLoaded(false)
            setFailure('viewer')
          }
        }
        window.addEventListener('message', onMessage)
        return () => window.removeEventListener('message', onMessage)
      }, [state])

      useEffect(() => {
        if (state.status !== 'ready' || loaded || failure !== null) return undefined
        const timer = setTimeout(() => setFailure('timeout'), 20000)
        return () => clearTimeout(timer)
      }, [state, loaded, failure, attempt])

      const failureCopy = failure === null
        ? null
        : failure === 'viewer'
          ? { title: t('viewerErrorTitle'), body: t('viewerErrorBody') }
          : { title: t('timeoutTitle'), body: t('timeoutBody') }

      let body
      if (state.status === 'ready') {
        body = h('div', { className: 'dsh-drawio-preview__frame-wrap' },
          loaded ? null : failureCopy !== null
            ? h('div', { className: 'dsh-drawio-preview__loading', role: 'alert' },
              h('p', { className: 'dsh-drawio-preview__error-title' }, failureCopy.title),
              h('p', { className: 'dsh-drawio-preview__error-body' }, failureCopy.body),
              h('button', {
                type: 'button',
                className: 'dsh-drawio-preview__retry',
                onClick: () => {
                  setFailure(null)
                  setLoaded(false)
                  setAttempt(value => value + 1)
                },
              }, t('retry')),
            )
            : h('div', { className: 'dsh-drawio-preview__loading', role: 'status' },
              h('span', { className: 'dsh-drawio-preview__spinner', 'aria-hidden': true }),
              t('loading'),
            ),
          h('iframe', {
            key: attempt,
            ref: frameRef,
            className: 'dsh-drawio-preview__frame',
            srcDoc: state.document,
            sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
            title: t('iframeTitle'),
            referrerPolicy: 'no-referrer',
            'data-drawio-viewer': 'true',
            onLoad: () => {
              try {
                const frame = frameRef.current
                if (frame && frame.contentWindow) {
                  frame.contentWindow.postMessage({ source: 'dsh-drawio-preview-parent', kind: 'probe' }, '*')
                }
              } catch {}
            },
          }),
          state.link ? h('a', {
            className: 'dsh-drawio-preview__open',
            href: state.link,
            target: '_blank',
            rel: 'noopener noreferrer',
            title: t('openWindowTitle'),
          }, t('openWindow')) : null,
        )
      } else if (state.status === 'error') {
        const copy = errorCopy(state.reason, t)
        body = h('div', { className: 'dsh-drawio-preview__status', role: 'alert' },
          h('span', { className: 'dsh-drawio-preview__error-icon', 'aria-hidden': true }, '!'),
          h('p', { className: 'dsh-drawio-preview__error-title' }, copy.title),
          h('p', { className: 'dsh-drawio-preview__error-body' }, copy.body),
        )
      } else {
        body = h('div', { className: 'dsh-drawio-preview__loading', role: 'status' },
          h('span', { className: 'dsh-drawio-preview__spinner', 'aria-hidden': true }),
          t('loading'),
        )
      }

      const busy = state.status === 'loading' || (state.status === 'ready' && !loaded && failure === null)
      return h('div', { className: 'dsh-drawio-preview', 'data-drawio-preview': state.status, 'aria-busy': busy ? 'true' : undefined },
        h('style', null, CSS),
        body,
      )
    }

    return {
      inject: ['slots', 'locale', 'documentPreviews'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'drawio-preview: dictionaries')
        ctx.effect(() => ctx.documentPreviews.register({
          id: RENDERER_ID,
          extensions: ['drawio'],
          priority: 'extension',
          title: () => t('title'),
          loading: 'bytes-complete',
          wrap: false,
        }), 'drawio-preview: renderer')
        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.document', () => ctx.slots.register({
          name: 'sidebar.right.tab.document',
          key: RENDERER_ID,
          locale: NS,
        }, DrawioPreview)), 'drawio-preview: renderer body')
        ctx.effect(() => {
          let idleId
          let timer
          const start = () => { warmViewer().catch(() => {}) }
          if (typeof requestIdleCallback === 'function') idleId = requestIdleCallback(start, { timeout: 1200 })
          else timer = setTimeout(start, 300)
          return () => {
            if (idleId !== undefined) cancelIdleCallback(idleId)
            if (timer !== undefined) clearTimeout(timer)
          }
        }, 'drawio-preview: warm viewer')
      },
    }
  },
})

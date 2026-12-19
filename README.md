# draw.io preview for DSH

This local DSH plugin adds a renderer for `.drawio` files in the right sidebar. Clicking a `.drawio` file now opens the diagram instead of its raw XML.

## How it works

The plugin registers the `drawio` extension with DSH's document preview registry and adds a `DrawioPreview` body to the `sidebar.right.tab.document` slot. It reads the file through the preview's normal workspace reader, checks that it is valid draw.io XML, and renders it with draw.io's lightweight static viewer inside a sandboxed iframe. The iframe holds a small HTML document with the diagram in a `data-mxgraph` attribute and one external script from `https://viewer.diagrams.net/js/viewer-static.min.js`.

To shorten the first preview, the plugin starts fetching that script during browser idle time right after startup (about 1.5 MB compressed, cached for 30 days by draw.io's HTTP headers). When a diagram is opened, a finished prefetch is served directly from the HTTP cache; if it is still in flight, the preview waits at most one second for it and then starts loading anyway. Only the viewer script is prefetched at startup; the diagram itself is never part of that request.

The diagram is still handed to the third-party viewer script inside the sandboxed iframe: that script can read the complete diagram and may make further network requests or load external resources. Loading the viewer requires network access to `viewer.diagrams.net`. The preview never changes the `.drawio` file.

## Using it

- Click any `.drawio` file in the sidebar file tree.
- Use the viewer dropdown in the preview header to switch between **draw.io preview** and the built-in plain-text viewer (useful for inspecting XML).
- Hover over the diagram for the viewer's zoom, layers, pages and lightbox controls (multi-page files can be switched from the pages control).
- Use **Open viewer in new window** in the preview's lower-right corner to open the full online viewer in its own window. Its compressed URL is built only after the preview has rendered, during idle time, so large diagrams do not slow the first paint; the viewer server is contacted only if the link is clicked.
- Use the preview header's reload action after editing the file externally.

## Requirements and limits

- A Chromium-based DSH client. `CompressionStream('deflate-raw')` is needed only for the optional new-window link; the in-sidebar preview itself does not depend on it.
- Network access to `viewer.diagrams.net`. No draw.io account is needed.
- The viewer script, fonts and icons come from `viewer.diagrams.net` and run in a sandboxed iframe. The diagram is passed to that script at preview time. The plugin cannot control what that script does with the diagram afterwards; use the plain-text viewer or draw.io Desktop for diagrams that must not be shared with an online viewer.
- Preview is read-only. Edit the diagram with draw.io Desktop, draw.io for VS Code, or a draw.io editor link.
- Very large diagrams can be heavy in the sidebar; switch to plain text or open them in draw.io Desktop if the preview is slow. If the optional new-window URL would exceed 1,500,000 characters, that link is hidden while the in-sidebar preview still works.
- Files that are not valid UTF-8 or not valid draw.io XML show an explanation. Use the viewer dropdown to inspect the raw source. If the viewer script fails to load or the diagram render fails, an overlay offers Retry. The same happens if no render confirmation arrives within 20 seconds, and the new-window link remains available.

The plugin is independent of the `drawio` MCP connection and works in every session of the profile. Toggle it in **Plugins** or remove it there.

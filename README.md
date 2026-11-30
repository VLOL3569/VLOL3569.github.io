# Owen Liu — Portfolio v2

Static site, no build step. Open `index.html`, or serve it locally
(`python -m http.server` / `npx http-server .`). A local server is needed once the
3D viewer loads STL files, because browsers block `fetch` on `file://`.

## Layout
- `index.html`: home page (intro, project grid, about, contact)
- `projects/*.html`: one detail page per project
- `css/style.css`: all styles; colour tokens at the top (light + dark)
- `js/main.js`: theme toggle, side-index highlighting, and the `mountViewer()` stub
- `assets/img/`, `assets/files/`: images and PDFs
- `models/`: put STL files here

## Filling in placeholders
Anything I didn't have information for is marked:
- `<p class="todo">…</p>`: dashed box with a TODO label. Replace the text and delete `class="todo"`.
- `<span class="todo-inline">…</span>`: inline fields in the spec tables (date, team size, role).

Search for `todo` to find them all before you publish.

## 3D viewer
The hip implant and chopper pages each have a placeholder:

```html
<figure class="viewer" data-model="../models/hip-implant.stl">
  <div class="viewer-bar">… Reset / Wireframe buttons (disabled) …</div>
  <div class="viewer-stage">
    <div class="viewer-empty">…placeholder…</div>
  </div>
</figure>
```

`js/main.js` calls `mountViewer(stage, src)` for every `.viewer[data-model]`.
Put your renderer there: append the canvas to `.viewer-stage`, remove `.viewer-empty`
once the model loads, and enable the buttons. The stage already sizes the canvas to fill it.

To add a viewer to another project, copy the `<figure class="viewer">` block and
change `data-model`.

## Adding a project
1. Copy a `<li class="card">` in `index.html` and update the count in the section head.
2. Copy a page in `projects/`, then update the prev/next links on its neighbours.

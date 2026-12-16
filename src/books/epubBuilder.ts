import JSZip from 'jszip'
import type { Block, Chapter } from './pdfReflow'

export interface BuiltBook {
  epub: Blob
  /** Hoja del PDF original → dónde quedó en el libro convertido ("cap3.xhtml#pg-41"). */
  pageMap: Record<number, string>
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Mismo estilo base que el libro de bienvenida: el ambiente y la letra los pone el lector. */
const CSS = `body { margin: 0; }
h1 { font-size: 1.6em; line-height: 1.2; margin: 0 0 1em; }
h2 { font-size: 1.3em; line-height: 1.25; margin: 1.4em 0 .7em; }
h3 { font-size: 1.1em; line-height: 1.3; margin: 1.2em 0 .5em; }
p { margin: 0 0 1em; text-align: justify; hyphens: auto; -webkit-hyphens: auto; }
.title-page { text-align: center; padding-top: 30%; }
.title-page h1 { font-size: 2em; margin-bottom: .6em; }
.title-page .author { font-style: italic; opacity: .8; }
.pg { display: inline; }`

function xhtml(title: string, body: string, lang = 'es') {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${lang}" lang="${lang}">
<head><meta charset="UTF-8"/><title>${esc(title)}</title><link rel="stylesheet" href="style.css"/></head>
<body>${body}</body>
</html>`
}

function renderBlocks(blocks: Block[], file: string, pageMap: Record<number, string>, chapterTitle: string): string {
  let html = ''
  let titleShown = false
  for (const b of blocks) {
    if (b.kind === 'pagemark') {
      html += `<span class="pg" id="pg-${b.page}"></span>`
      pageMap[b.page] ??= `${file}#pg-${b.page}`
    } else if (b.kind === 'heading') {
      const level = titleShown ? Math.max(2, b.level) : b.level
      if (!titleShown && b.text === chapterTitle) titleShown = true
      html += `<h${level}>${esc(b.text)}</h${level}>`
    } else html += `<p>${esc(b.text)}</p>`
  }
  // Si el capítulo no empezaba con su título (p. ej. viene del índice del PDF), lo agregamos.
  if (!titleShown && !/^Parte \d+$/.test(chapterTitle)) html = `<h1>${esc(chapterTitle)}</h1>` + html
  return `<section epub:type="chapter">${html}</section>`
}

export async function buildEpub(meta: { title: string; author: string | null; language: string | null }, chapters: Chapter[]): Promise<BuiltBook> {
  const zip = new JSZip()
  const pageMap: Record<number, string> = {}
  const lang = meta.language?.slice(0, 2) || 'es'

  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' })
  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`,
  )
  zip.file('OEBPS/style.css', CSS)
  zip.file(
    'OEBPS/portada.xhtml',
    xhtml(meta.title, `<section class="title-page"><h1>${esc(meta.title)}</h1>${meta.author ? `<p class="author">${esc(meta.author)}</p>` : ''}</section>`, lang),
  )

  const files = chapters.map((c, i) => {
    const file = `cap${i + 1}.xhtml`
    zip.file(`OEBPS/${file}`, xhtml(c.title, renderBlocks(c.blocks, file, pageMap, c.title), lang))
    return file
  })

  zip.file(
    'OEBPS/nav.xhtml',
    xhtml(
      'Índice',
      `<nav epub:type="toc"><h1>Índice</h1><ol>${chapters.map((c, i) => `<li><a href="${files[i]}">${esc(c.title)}</a></li>`).join('')}</ol></nav>`,
    ),
  )
  zip.file(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="${lang}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="uid">urn:lyra:pdf:${Date.now()}</dc:identifier>
    <dc:title>${esc(meta.title)}</dc:title>
    ${meta.author ? `<dc:creator>${esc(meta.author)}</dc:creator>` : ''}
    <dc:language>${lang}</dc:language>
    <meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="css" href="style.css" media-type="text/css"/>
    <item id="portada" href="portada.xhtml" media-type="application/xhtml+xml"/>
    ${files.map((f, i) => `<item id="c${i + 1}" href="${f}" media-type="application/xhtml+xml"/>`).join('\n    ')}
  </manifest>
  <spine>
    <itemref idref="portada"/>
    ${files.map((_, i) => `<itemref idref="c${i + 1}"/>`).join('\n    ')}
  </spine>
</package>`,
  )

  const epub = await zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip', compression: 'DEFLATE' })
  return { epub, pageMap }
}

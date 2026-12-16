// Genera public/welcome/bienvenida.epub: el libro de bienvenida que viene con la app.
// Uso: node scripts/build-welcome-epub.mjs
import JSZip from 'jszip'
import { mkdirSync, writeFileSync } from 'node:fs'

const chapters = [
  {
    title: 'Hola, lector',
    body: `
<p>Bienvenido a Lyra. Este pequeño libro vive dentro de la app para que pruebes todo sin buscar nada: pasa las páginas, cambia la luz y juega con la letra.</p>
<p>Para avanzar, toca el lado derecho de la pantalla o desliza el dedo hacia la izquierda. Para volver, toca el lado izquierdo. Si tocas el centro, aparecen los controles; se esconden solos cuando sigues leyendo.</p>
<p>No necesitas internet para nada de esto. Tus libros, tu avance y tus ajustes se guardan en tu teléfono.</p>`,
  },
  {
    title: 'Cuidar la vista',
    body: `
<p>Toca el sol en la parte de arriba para abrir <em>Cuidar mi vista</em>. Ahí encontrarás cuatro ambientes:</p>
<ul>
<li><strong>Día Claro</strong>, para leer con buena luz.</li>
<li><strong>Papel Crema</strong>, que se siente como un libro de papel.</li>
<li><strong>Noche Suave</strong>, oscuro sin deslumbrar.</li>
<li><strong>Descanso Nocturno</strong>, con luz muy cálida para antes de dormir.</li>
</ul>
<p>Los cambios de color tardan unos segundos a propósito: así tus ojos se adaptan sin sobresaltos.</p>
<p>La <strong>luz cálida</strong> quita luz azul de toda la pantalla. Si dejas encendida la opción automática, sube sola al anochecer.</p>`,
  },
  {
    title: 'Letra a tu medida',
    body: `
<p>En el mismo panel puedes agrandar la letra, dar más aire entre líneas y elegir entre tres tipografías: <em>Clásica</em>, para leer horas; <em>Moderna</em>, limpia y sin adornos; y <em>Fácil de leer</em>, pensada para dislexia y baja visión.</p>
<p>Prueba ahora: cambia el tamaño y observa cómo este párrafo se reacomoda sin perder tu lugar.</p>
<p>Si llevas un buen rato leyendo, Lyra te recordará con amabilidad que mires algo lejano unos segundos. Puedes cambiar cada cuánto, o apagarlo, desde el mismo panel.</p>`,
  },
  {
    title: 'Tus libros',
    body: `
<p>Vuelve a la biblioteca con la flecha de arriba y toca <strong>+</strong> para añadir tus propios libros EPUB o PDF. Lyra toma la portada, el título y el autor por ti.</p>
<p>Si intentas añadir un libro que ya tienes, te avisará en lugar de duplicarlo. Y tu archivo original nunca se modifica.</p>
<p>Cuando cierres un libro, recordaremos la página exacta. La próxima vez aparecerá arriba, en <em>Seguir leyendo</em>.</p>
<p>Eso es todo. Que disfrutes la lectura.</p>`,
  },
]

const css = `body { margin: 0; } h1 { font-size: 1.6em; line-height: 1.2; margin: 0 0 1em; } p { margin: 0 0 1em; text-align: justify; } li { margin-bottom: .5em; }`

const cover = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#9C5B2E"/><stop offset="1" stop-color="#5E3417"/></linearGradient></defs>
  <rect width="600" height="900" fill="url(#g)"/>
  <rect x="40" y="40" width="520" height="820" fill="none" stroke="#F4ECD8" stroke-opacity="0.35" stroke-width="2"/>
  <g transform="translate(300 330)"><path d="M-70 90V-90h36v144h84v36z" fill="#F4ECD8"/><circle cx="80" cy="-60" r="28" fill="#D9A066"/></g>
  <text x="300" y="610" text-anchor="middle" font-family="Georgia, serif" font-size="64" fill="#F4ECD8">Bienvenida</text>
  <text x="300" y="670" text-anchor="middle" font-family="Georgia, serif" font-size="30" fill="#F4ECD8" fill-opacity="0.8">a Lyra</text>
</svg>`

const xhtml = (title, body) => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="es" lang="es">
<head><meta charset="UTF-8"/><title>${title}</title><link rel="stylesheet" href="style.css"/></head>
<body><section epub:type="chapter"><h1>${title}</h1>${body}</section></body>
</html>`

const nav = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="es" lang="es">
<head><meta charset="UTF-8"/><title>Índice</title></head>
<body><nav epub:type="toc"><h1>Índice</h1><ol>
${chapters.map((c, i) => `<li><a href="cap${i + 1}.xhtml">${c.title}</a></li>`).join('\n')}
</ol></nav></body></html>`

const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="es">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="uid">urn:lyra:bienvenida:1</dc:identifier>
    <dc:title>Bienvenida a Lyra</dc:title>
    <dc:creator>Equipo de Lyra</dc:creator>
    <dc:language>es</dc:language>
    <meta property="dcterms:modified">2026-12-15T00:00:00Z</meta>
    <meta name="cover" content="cover"/>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="cover" href="cover.svg" media-type="image/svg+xml" properties="cover-image"/>
    <item id="css" href="style.css" media-type="text/css"/>
    ${chapters.map((_, i) => `<item id="cap${i + 1}" href="cap${i + 1}.xhtml" media-type="application/xhtml+xml"/>`).join('\n    ')}
  </manifest>
  <spine>
    ${chapters.map((_, i) => `<itemref idref="cap${i + 1}"/>`).join('\n    ')}
  </spine>
</package>`

const zip = new JSZip()
zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' })
zip.file('META-INF/container.xml', `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>`)
zip.file('OEBPS/content.opf', opf)
zip.file('OEBPS/nav.xhtml', nav)
zip.file('OEBPS/style.css', css)
zip.file('OEBPS/cover.svg', cover)
chapters.forEach((c, i) => zip.file(`OEBPS/cap${i + 1}.xhtml`, xhtml(c.title, c.body)))

const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', mimeType: 'application/epub+zip' })
mkdirSync('public/welcome', { recursive: true })
writeFileSync('public/welcome/bienvenida.epub', buf)
console.log(`public/welcome/bienvenida.epub (${buf.length} bytes)`)

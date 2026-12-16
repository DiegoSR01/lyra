import literata from '@fontsource-variable/literata/files/literata-latin-wght-normal.woff2?url'
import literataExt from '@fontsource-variable/literata/files/literata-latin-ext-wght-normal.woff2?url'
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'
import interExt from '@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2?url'
import atkinson400 from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2?url'
import atkinson700 from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2?url'

const abs = (u: string) => new URL(u, document.baseURI).href

/** Las mismas tipografías de la app, disponibles dentro del libro (que vive en su propio documento). */
export function fontFaceCss(): string {
  const latinExt = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF'
  const face = (family: string, url: string, weight: string, range?: string) =>
    `@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${weight};src:url(${abs(url)}) format('woff2');${range ? `unicode-range:${range};` : ''}}`
  return [
    face('Literata Variable', literata, '200 900'),
    face('Literata Variable', literataExt, '200 900', latinExt),
    face('Inter Variable', inter, '100 900'),
    face('Inter Variable', interExt, '100 900', latinExt),
    face('Atkinson Hyperlegible', atkinson400, '400'),
    face('Atkinson Hyperlegible', atkinson700, '700'),
  ].join('\n')
}

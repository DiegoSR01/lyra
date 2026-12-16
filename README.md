# Lyra

**Un lector de libros EPUB y PDF que funciona sin internet y cuida tu vista.**

Lyra está pensada para cualquier persona que disfrute leer: abre tus libros, elige un ambiente de luz cómodo y lee sin distracciones, incluso en modo avión.

> Estado: en desarrollo (paso 2 de 4: biblioteca y lector).

## Lo que ya funciona

- **Portadas propias de Lyra**: todos los libros llevan una portada del mismo tamaño y estilo editorial, con su título y autor, un color de encuadernación y un adorno elegidos según el libro. Se dibujan con HTML y SVG, así que se ven nítidas y no ocupan espacio.
- **Biblioteca**: añade EPUB o PDF (o arrástralos en computadora). Lyra saca portada, título y autor, detecta libros repetidos por su firma SHA-256 y nunca modifica el archivo original.
- **Lectura como en un libro real**: cada hoja llena la pantalla (sin barra de estado), con encabezado del capítulo y pie de página discretos, y la hoja nueva entra deslizándose.
- **Lector EPUB** paginado: toca los lados o desliza para pasar página, toca el centro para ver los controles, índice de capítulos y tu tipografía aplicada dentro del libro.
- **PDF convertidos en libro**: Lyra extrae el texto de cada PDF (sin importar su letra, tamaño o márgenes), reconstruye párrafos y títulos, une palabras cortadas con guion, quita encabezados y números de página, entiende hojas a dos columnas y arma capítulos. El resultado se lee exactamente igual que cualquier EPUB, con tu ambiente y tu letra. Los PDF escaneados (solo imagen) se muestran tal cual.
- **Página original del PDF** a un toque, página por página: recorta los márgenes en blanco para que el contenido ocupe la pantalla, con zoom y colores adaptados en modo noche. Solo mantiene dibujadas la hoja anterior, la actual y la siguiente.
- **Sonido de papel** al pasar cada hoja y al abrir un libro, generado al momento (sin archivos de audio) y desactivable.
- **Guardado automático** de la página exacta y sección *Seguir leyendo*.
- **Recordatorio de descanso** amable (cada 20, 30 o 45 minutos de lectura real) y **luz cálida automática** al anochecer.
- **Libro de bienvenida** incluido para probar todo en segundos.

- **4 ambientes de lectura** — Día Claro, Papel Crema, Noche Suave y Descanso Nocturno — validados automáticamente para tener buen contraste sin blancos cegadores ni negros agresivos.
- **Luz cálida** ajustable que quita luz azul de toda la pantalla, con cambios graduales de 4 segundos para no encandilar.
- **Tipografías curadas** (Clásica, Moderna y Fácil de leer para dislexia) incluidas en la app, sin descargas.
- **Biblioteca local en SQLite** que se crea y actualiza sola, también en la versión web.
- Ajustes que se recuerdan y se aplican **antes del primer cuadro**, sin destellos al abrir.

## Hoja de ruta

1. ✅ Base, sistema de diseño, base de datos local y APK automática
2. ✅ Biblioteca con importación de EPUB/PDF, lector y panel de confort completo
3. Subrayados, cuaderno de notas, búsqueda y exportación
4. Demo web pública, capturas y versión descargable

La especificación completa del producto está en [`docs/especificacion.md`](docs/especificacion.md).

## Tecnología

| Capa | Herramientas |
| --- | --- |
| Interfaz | React 19, TypeScript, CSS con `@property` para transiciones de color |
| Lectura | epub.js (EPUB), PDF.js (PDF) cargados solo al abrir un libro |
| Móvil | Capacitor (Android primero, iOS después) |
| Datos | SQLite nativo en modo WAL; SQLite WebAssembly en la web |
| Calidad | Vitest, oxlint, GitHub Actions que compila la APK en cada cambio |

## Probarlo

**En Android:** descarga la APK `lyra-debug-apk` desde la última ejecución de [Actions](../../actions) e instálala (permite "orígenes desconocidos").

**En tu computadora:**

```bash
npm install
npm run dev        # abre http://localhost:5173
npm test           # pruebas
```

**Compilar para Android localmente** (requiere Node 24, JDK 21 y Android Studio):

```bash
npm run android:sync
npm run android:open
```

## Estructura

```
src/
  theme/       ambientes, ajustes de confort y contraste
  db/          esquema SQLite y migraciones
  components/  panel de confort, controles y luz cálida
  screens/     pantallas de la app
  books/       importación, metadatos y repositorio de libros
  reader/      lector EPUB (epub.js) y PDF (PDF.js), tiempo de lectura
scripts/       genera el libro de bienvenida
android/       proyecto nativo generado por Capacitor
```

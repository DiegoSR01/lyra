# Lyra

**Un lector de libros EPUB y PDF que funciona sin internet y cuida tu vista.**

Lyra está pensada para cualquier persona que disfrute leer: abre tus libros, elige un ambiente de luz cómodo y lee sin distracciones, incluso en modo avión.

> Estado: en desarrollo (paso 1 de 4: base y sistema de diseño).

## Lo que ya funciona

- **4 ambientes de lectura** — Día Claro, Papel Crema, Noche Suave y Descanso Nocturno — validados automáticamente para tener buen contraste sin blancos cegadores ni negros agresivos.
- **Luz cálida** ajustable que quita luz azul de toda la pantalla, con cambios graduales de 4 segundos para no encandilar.
- **Tipografías curadas** (Clásica, Moderna y Fácil de leer para dislexia) incluidas en la app, sin descargas.
- **Biblioteca local en SQLite** que se crea y actualiza sola, también en la versión web.
- Ajustes que se recuerdan y se aplican **antes del primer cuadro**, sin destellos al abrir.

## Hoja de ruta

1. ✅ Base, sistema de diseño, base de datos local y APK automática
2. Biblioteca con importación de EPUB/PDF, lector y panel de confort completo
3. Subrayados, cuaderno de notas, búsqueda y exportación
4. Demo web pública, capturas y versión descargable

La especificación completa del producto está en [`docs/especificacion.md`](docs/especificacion.md).

## Tecnología

| Capa | Herramientas |
| --- | --- |
| Interfaz | React 19, TypeScript, CSS con `@property` para transiciones de color |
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
android/       proyecto nativo generado por Capacitor
```

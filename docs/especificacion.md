# Especificación Integral del Proyecto: Plataforma de Lectura Profunda *Offline-First* y Confort Visual

## 1. Definición del Proyecto

### 1.1 Resumen Ejecutivo

El presente proyecto consiste en el diseño y desarrollo de una aplicación multiplataforma de lectura y organización personal de libros con estética editorial moderna, funcionamiento completo sin internet (*offline-first*) y protección avanzada de la vista. A diferencia de los lectores tradicionales que resultan rígidos o visualmente cansados, o de las herramientas técnicas complejas de gestionar, esta aplicación ofrece una experiencia **intuitiva, elegante y lista para usar desde el primer segundo**, dirigida a cualquier persona que disfrute leer o estudiar sin necesidad de conocimientos técnicos.

### 1.2 Problema a Resolver

1. **Dependencia de internet:** Muchas aplicaciones de lectura bloquean o limitan el acceso a los libros, las búsquedas o las notas cuando el usuario viaja, está en zonas sin señal o simplemente prefiere desconectarse.

2. **Fatiga y cansancio visual:** Leer en pantallas durante horas provoca ardor ocular, dolor de cabeza y alteración del sueño debido al exceso de luz azul, contrastes agresivos o tipografías mal adaptadas.

3. **Interfaces complicadas o poco atractivas:** Muchas herramientas potentes parecen diseñadas solo para perfiles técnicos, abrumando al usuario común con configuraciones complejas, menús ocultos o formatos difíciles de manejar.

4. **Notas dispersas e inaccesibles:** Los subrayados y apuntes quedan perdidos dentro de cada libro, sin una forma sencilla y visual de revisarlos, organizarlos o compartirlos.

### 1.3 Propuesta de Valor

* **Diseño editorial atractivo y calidez visual:** Una interfaz limpia, moderna y acogedora que recuerda a una librería y sala de lectura física, con transiciones suaves, portadas en alta calidad y cero desorden visual.

* **Simplicidad absoluta (*Zero-Config*):** Todo funciona de inmediato tras abrir o arrastrar un archivo, sin configuraciones técnicas, servidores que instalar ni términos complejos.

* **Cuidado real de la vista:** Ajustes visuales inteligentes (luz cálida, modo papel, brillo suave nocturno y recordatorios amables de descanso) accesibles con un solo toque.

* **Lectura sin conexión y conocimiento organizado:** Biblioteca 100 % disponible sin internet, con búsqueda inteligente en lenguaje natural y exportación sencilla de notas y citas.

### 1.4 Público Objetivo

* **Lectores cotidianos y aficionados a la lectura:** Personas que leen novelas, ensayos, desarrollo personal o revistas en `EPUB` o `PDF` y buscan una app bonita, cómoda y sin distracciones.

* **Estudiantes y autodidactas de cualquier área:** Usuarios que necesitan subrayar, tomar notas rápidas y repasar ideas sin lidiar con herramientas técnicas.

* **Profesionales y lectores nocturnos:** Personas que leen antes de dormir o después de largas jornadas frente a pantallas y necesitan proteger su vista.

## 2. Objetivos del Proyecto

### 2.1 Objetivo General

Desarrollar una aplicación de lectura multiplataforma visualmente atractiva, profesional y sumamente fácil de usar, que permita leer libros `EPUB` y `PDF` sin conexión a internet, proteja la salud visual mediante controles ergonómicos intuitivos y facilite la organización y recuperación de notas para cualquier tipo de usuario.

### 2.2 Objetivos Específicos

1. **Ofrecer una experiencia de usuario (UX/UI) de nivel editorial:** Diseñar una interfaz limpia, minimalista y visualmente gratificante donde las portadas, el texto y los controles esenciales sean claros e intuitivos desde el primer uso.

2. **Eliminar la fricción técnica:** Automatizar por completo la importación, organización, indexación y respaldo local para que el usuario jamás tenga que configurar bases de datos, rutas o parámetros avanzados.

3. **Proteger el bienestar ocular:** Proveer modos visuales preconfigurados con un clic (Día, Papel Cálido, Noche Suave, Lectura Nocturna), ajuste fluido de luz cálida y pausas saludables configurables.

4. **Garantizar lectura ininterrumpida sin internet:** Asegurar que abrir libros, pasar páginas, subrayar, buscar ideas y exportar apuntes funcione de manera instantánea sin conexión.

5. **Simplificar la gestión de notas y búsqueda inteligente:** Permitir encontrar cualquier pasaje o idea recordada con palabras cotidianas y exportar los subrayados en formatos amigables (PDF bonito, documento de texto/Word o notas simples) además de opciones avanzadas.

## 3. Filosofía de Diseño, Estética y Experiencia de Usuario (UX/UI)

### 3.1 Principios de Diseño Visual

* **Estética de Librería y Papel:** Uso de paletas cromáticas armónicas inspiradas en papel natural, tintas suaves y tonos cálidos en lugar de blancos puros cegadores o negros absolutos agresivos.

* **Jerarquía Visual Clara:** Protagonismo total para las portadas de los libros en la biblioteca y para el texto durante la lectura; los menús permanecen ocultos hasta que el usuario toca el centro de la pantalla o mueve el cursor.

* **Microinteracciones Fluidas:** Animaciones sutiles y naturales al abrir un libro, pasar páginas, activar la luz cálida o guardar un subrayado, transmitiendo calidad y solidez profesional.

* **Tipografía Legible y Cuidada:** Selección curada de fuentes diseñadas específicamente para lectura prolongada (serif editorial, sans-serif moderna y fuente amigable para dislexia), con nombres descriptivos en lugar de tecnicismos.

### 3.2 Principios de Facilidad de Uso (Para Usuarios No Técnicos)

* **Incorporación en 10 segundos (*Onboarding* sin fricciones):** Al abrir la app por primera vez, el usuario puede arrastrar sus libros o elegir una carpeta con un botón grande y claro, incluyendo un libro de bienvenida interactivo para probar las funciones al instante.

* **Lenguaje Humano y Cercano:** Evitar términos técnicos en la interfaz (por ejemplo, usar *"Luz cálida"* en lugar de *"Temperatura Kelvin"*, *"Buscar por idea o tema"* en lugar de *"Búsqueda semántica vectorial"*, y *"Guardar copia de notas"* en lugar de *"Exportar JSON/LaTeX"* como opción principal).

* **Ajustes Rápidos en Un Solo Toque:** Un panel flotante limpio permite cambiar el tono de página, tamaño de letra, brillo y luz cálida mediante deslizadores visuales con vista previa en tiempo real.

* **Valores Predeterminados Inteligentes:** La aplicación funciona de manera óptima sin tocar ningún ajuste, pero permite personalizar cada detalle de forma gradual si el usuario lo desea.

## 4. Alcance del Proyecto

### 4.1 Dentro del Alcance (In-Scope)

* **Biblioteca Visual Atractiva:**

  * Vista en estantería/cuadrícula con portadas en alta resolución, barras visuales de progreso discreto y colecciones fáciles de crear (ej. *"Leyendo ahora"*, *"Favoritos"*, *"Para estudiar"*).

  * Importación sencilla mediante arrastrar y soltar (*drag & drop*) o selector de archivos nativo para `EPUB` y `PDF`.

* **Visor de Lectura Inmersivo:**

  * Soporte fluido para `EPUB` (texto adaptable a cualquier tamaño de pantalla) y `PDF` (lectura nítida con zoom suave, ajuste automático a pantalla y vista de página única o doble).

  * Guardado automático de la última página leída y tabla de capítulos limpia.

* **Centro de Confort Visual (Cuidado de la Vista):**

  * 4 ambientes listos para usar: **Día Claro**, **Papel Crema**, **Noche Suave** y **Modo Descanso Nocturno** (filtro cálido intenso).

  * Deslizador suave de **Luz Cálida** (filtro de luz azul) con opción de activación automática al atardecer.

  * Atenuación automática de imágenes brillantes cuando se lee de noche para evitar destellos.

  * Recordatorio amable y no intrusivo de descanso visual (ej. cada 20 minutos de lectura continua, configurable o desactivable con un toque).

* **Subrayados, Notas y Repaso Sencillo:**

  * Seleccionar cualquier frase despliega una barra flotante elegante con colores pastel armónicos para subrayar, añadir una nota rápida o copiar la cita.

  * Cuaderno de notas integrado donde se reúnen todos los subrayados organizados por libro con su portada y capítulo.

* **Búsqueda Inteligente en Lenguaje Cotidiano:**

  * Buscador único capaz de encontrar tanto palabras exactas como ideas o conceptos relacionados dentro de un libro o en toda la biblioteca, sin requerir internet.

* **Exportación Amigable y Avanzada:**

  * Opciones claras para compartir o guardar apuntes como documento listo para leer/imprimir (`PDF` estilizado o texto enriquecido/Markdown), además de formatos estructurados (`LaTeX`, `JSON`, `CSV`) agrupados bajo *"Opciones avanzadas"*.

* **Respaldo y Sincronización Opcional:**

  * Posibilidad opcional de iniciar sesión con un clic para mantener el progreso y las notas sincronizados entre computadora, tablet o teléfono cuando haya internet.

### 4.2 Fuera del Alcance Inicial (Out-of-Scope)

* Tienda de compra o venta de libros dentro de la aplicación.

* Eliminación de bloqueos anticopia (DRM) de plataformas comerciales.

* Herramientas de edición compleja para modificar el diseño interno o código de los libros.

* Configuraciones técnicas expuestas al usuario final (consolas, parámetros de modelos de IA o edición manual de bases de datos).

## 5. Reglas de Negocio

| ID | Categoría | Regla de Negocio | 
| ----- | ----- | ----- | 
| **RN-01** | **Simplicidad y Cero Configuración** | Ninguna función principal puede exigir configuración técnica previa. La importación, indexación y cuidado visual deben operar con valores óptimos desde el primer inicio. | 
| **RN-02** | **Offline-First Garantizado** | Leer, subrayar, cambiar la iluminación, buscar en la biblioteca y exportar notas deben funcionar al 100 % sin conexión a internet y sin mensajes de error de red. | 
| **RN-03** | **Protección del Archivo Original** | Los libros importados nunca se alteran ni se dañan; todos los subrayados, marcadores y notas se guardan de forma segura aparte. | 
| **RN-04** | **Prevención de Duplicados** | Si el usuario importa un libro que ya tiene en su biblioteca, la app lo detecta automáticamente (mediante firma `SHA-256`) y le ofrece abrir el existente en lugar de duplicarlo. | 
| **RN-05** | **Transición Suave de Luz** | Al cambiar entre modos de día/noche o activar la luz cálida automática, el cambio de color debe realizarse de forma gradual (3 a 5 segundos) para no lastimar ni encandilar la vista. | 
| **RN-06** | **Suavizado de Imágenes Nocturno** | En modos oscuros o nocturnos, las ilustraciones o páginas con fondo blanco brillante deben atenuarse automáticamente para evitar destellos molestos. | 
| **RN-07** | **Lectura Inmediata sin Esperas** | Al añadir un libro nuevo, el usuario debe poder empezar a leerlo al instante; la preparación de búsqueda inteligente ocurre silenciosamente en segundo plano sin ralentizar la app. | 
| **RN-08** | **Guardado Automático Continuo** | El usuario nunca debe preocuparse por "guardar" su avance; la página exacta y cada nota se respaldan automáticamente al instante. | 
| **RN-09** | **Sincronización Segura sin Pérdidas** | Si el usuario usa varios dispositivos sin conexión y luego se conecta, las notas nunca se borran por conflicto; se conservan todas las anotaciones y prevalece la última página leída. | 
| **RN-10** | **Adaptación Automática al Equipo** | La aplicación detecta automáticamente la capacidad del dispositivo para ajustar la calidad visual y activar funciones inteligentes ligeras sin volver lento el equipo. | 

## 6. Requerimientos Funcionales y No Funcionales

### 6.1 Requerimientos Funcionales (RF)

* **RF-01 Biblioteca Visual e Importación Simple:** Importar archivos `EPUB` y `PDF` arrastrando a la ventana o mediante botón, extrayendo portada, título y autor automáticamente.

* **RF-02 Visor Limpio e Inmersivo:** Mostrar el contenido con interfaz libre de distracciones, navegación fluida por capítulos, barra de progreso sutil y ajuste automático de pantalla.

* **RF-03 Panel Rápido de Confort Visual:** Permitir ajustar con controles visuales intuitivos el ambiente de color (Día, Papel Crema, Noche Suave, Nocturno), intensidad de luz cálida, tamaño de letra, espaciado y ancho de lectura.

* **RF-04 Descanso Visual Programable:** Mostrar un aviso amable y discreto tras periodos prolongados de lectura para invitar al usuario a relajar la vista.

* **RF-05 Subrayados y Notas Intuitivos:** Desplegar menú flotante al seleccionar texto para resaltar en colores suaves, agregar comentarios personales o marcar páginas favoritas.

* **RF-06 Cuaderno Centralizado de Apuntes:** Reunir todas las citas y notas en una vista visual agradable con filtros por libro, color o etiqueta.

* **RF-07 Buscador Inteligente Unificado:** Permitir buscar tanto frases exactas como conceptos descritos con palabras propias en toda la biblioteca offline, mostrando el fragmento exacto y su página.

* **RF-08 Exportación Sencilla:** Permitir guardar o compartir las notas de un libro con un par de clics en formatos cotidianos (documento listo para lectura/impresión, texto simple) y opciones avanzadas (`Markdown`, `LaTeX`, `JSON`, `CSV`).

* **RF-09 Lectura en Voz Alta (Audiolibro Instantáneo):** Permitir escuchar cualquier libro offline con voz natural y seguimiento visual del párrafo leído.

* **RF-10 Sincronización Opcional en la Nube:** Permitir respaldar y sincronizar progreso y notas entre dispositivos de forma transparente cuando exista conexión.

### 6.2 Requerimientos No Funcionales (RNF)

* **RNF-01 Estética y Pulido Visual:** Interfaz consistente con sistema de diseño unificado, iconografía clara, tipografía armoniosa y soporte fluido para pantallas de alta densidad (Retina/4K) y móviles.

* **RNF-02 Velocidad y Fluidez:** Apertura de cualquier libro en menos de `500 ms` y paso de página instantáneo ($< 100\text{ ms}$) sin parpadeos ni tiempos de carga visibles.

* **RNF-03 Cero Mantenimiento para el Usuario:** Base de datos local (`SQLite` en modo `WAL`) autogestionada y auto-reparable sin intervención manual.

* **RNF-04 Privacidad Total por Defecto:** Todos los libros, notas y búsquedas permanecen exclusivamente en el dispositivo del usuario salvo que active voluntariamente el respaldo en la nube.

* **RNF-05 Accesibilidad Universal:** Controles amplios y fáciles de pulsar, navegación completa por teclado/gestos, tipografía opcional para dislexia y alto contraste ajustable.

## 7. Arquitectura del Sistema (Transparente para el Usuario)

Aunque el usuario percibe una aplicación limpia, ligera y directa, internamente el sistema separa las responsabilidades en cuatro capas silenciosas para garantizar velocidad y estabilidad:

```
+-----------------------------------------------------------------------+
|              INTERFAZ EDITORIAL Y CONFORT VISUAL (UX/UI)              |
|  Estantería Visual | Lector Sin Distracciones | Filtro Luz Cálida     |
+-----------------------------------------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
|                MOTOR DE LECTURA DUAL (EPUB Y PDF)                     |
|   Adaptador EPUB (Texto Fluido)  |  Adaptador PDF (Renderizado Nítido)|
+-----------------------------------------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
|             ALMACÉN LOCAL INSTANTÁNEO (OFFLINE-FIRST)                 |
|   Copia Segura de Libros  |  Base de Datos Local (SQLite + Búsqueda)  |
+-----------------------------------------------------------------------+
                                   |
                 +-----------------+-----------------+
                 |                                   |
                 v                                   v
+---------------------------------+ +-----------------------------------+
|  BÚSQUEDA INTELIGENTE SILENCIOSA| |  RESPALDO EN NUBE (OPCIONAL)      |
|  Comprensión Local de Conceptos | |  Sincronización Automática        |
+---------------------------------+ +-----------------------------------+

```

### Stack Tecnológico Recomendado

* **Interfaz Visual Multiplataforma:** `TypeScript` y `React` con diseño responsivo y animaciones fluidas (`Framer Motion` / CSS moderno), empaquetado con `Tauri` (escritorio ligero y rápido) y `Capacitor` (iOS/Android) compartiendo la misma experiencia visual.

* **Renderizado Documental:** Motor `EPUB` con paginación natural y tipografía personalizable + motor `PDF` (`PDF.js` / `Pdfium`) con renderizado anticipado de páginas para lectura sin esperas.

* **Almacenamiento Local:** `SQLite` embebido con búsqueda rápida (`FTS5`) y búsqueda por similitud de ideas (`sqlite-vec`), totalmente invisible para el usuario.

* **Respaldo Opcional:** `PostgreSQL` (`Supabase`) con sincronización automática en segundo plano cuando el usuario decida conectar su cuenta.

## 8. Modelo de Datos Simplificado

El almacenamiento interno organiza la información de forma segura y ordenada:

```
-- Libros en la biblioteca del usuario
CREATE TABLE books (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT,
    format TEXT CHECK(format IN ('epub', 'pdf')) NOT NULL,
    file_path TEXT NOT NULL,
    file_hash TEXT UNIQUE NOT NULL,
    cover_path TEXT,
    language TEXT DEFAULT 'es',
    total_units INTEGER DEFAULT 0,
    index_status TEXT CHECK(index_status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- Punto exacto donde el usuario dejó la lectura
CREATE TABLE reading_progress (
    book_id TEXT PRIMARY KEY REFERENCES books(id) ON DELETE CASCADE,
    locator TEXT NOT NULL,
    percentage REAL DEFAULT 0.0,
    reading_time_seconds INTEGER DEFAULT 0,
    updated_at TEXT NOT NULL
);

-- Subrayados, notas personales y marcadores
CREATE TABLE annotations (
    id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    type TEXT CHECK(type IN ('highlight', 'note', 'bookmark')) NOT NULL,
    start_locator TEXT NOT NULL,
    end_locator TEXT,
    selected_text TEXT,
    note_content TEXT,
    color TEXT DEFAULT '#FDE047',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
);

-- Colecciones o etiquetas creadas por el usuario
CREATE TABLE tags (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE annotation_tags (
    annotation_id TEXT NOT NULL REFERENCES annotations(id) ON DELETE CASCADE,
    tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (annotation_id, tag_id)
);

-- Ambientes de confort visual (Día, Papel Crema, Noche Suave, Nocturno)
CREATE TABLE comfort_profiles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    theme_mode TEXT CHECK(theme_mode IN ('light', 'sepia', 'dark', 'night')) NOT NULL,
    warmth_level INTEGER DEFAULT 0,
    brightness_offset REAL DEFAULT 1.0,
    image_dimming REAL DEFAULT 0.0,
    font_family TEXT DEFAULT 'Literata',
    font_size INTEGER DEFAULT 18,
    line_height REAL DEFAULT 1.6,
    max_width_px INTEGER DEFAULT 720,
    break_reminder_minutes INTEGER DEFAULT 20,
    is_active INTEGER DEFAULT 0
);

-- Índice interno para búsqueda por palabras e ideas
CREATE TABLE document_chunks (
    id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    locator TEXT NOT NULL,
    content TEXT NOT NULL
);

-- Cola automática para sincronización cuando vuelva internet
CREATE TABLE sync_outbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    operation TEXT CHECK(operation IN ('upsert', 'delete')) NOT NULL,
    payload TEXT NOT NULL,
    created_at TEXT NOT NULL
);

```

## 9. Plan de Desarrollo por Fases

### Fase 1: Diseño Visual, Biblioteca y Lector Confortable *Offline*

* **Objetivo:** Entregar una aplicación visualmente hermosa, rápida y sumamente fácil de usar para leer `EPUB` y `PDF` sin internet cuidando la vista.

* **Entregables:**

  * Sistema de diseño editorial (paletas de color Día, Papel Crema, Noche Suave y Nocturno, tipografías curadas e iconografía limpia).

  * Biblioteca visual con estantería de portadas, importación por arrastrar y soltar, y libro interactivo de bienvenida.

  * Lector fluido para `EPUB` y `PDF` con guardado automático de página.

  * Panel rápido de confort visual con filtro gradual de luz cálida, atenuación de imágenes brillantes y recordatorio amable de descanso ocular.

### Fase 2: Subrayados, Cuaderno de Notas y Búsqueda Rápida

* **Objetivo:** Facilitar que cualquier lector guarde sus frases favoritas, tome apuntes y los exporte sin esfuerzo.

* **Entregables:**

  * Barra flotante intuitiva al seleccionar texto para subrayar en colores pastel, añadir notas o marcar páginas.

  * Vista visual de *"Mi Cuaderno de Notas"* organizada por libro y etiquetas.

  * Buscador instantáneo dentro del libro y en toda la biblioteca.

  * Exportación con un clic a documento listo para imprimir/compartir y formatos adicionales (`Markdown`, `LaTeX`, `JSON`, `CSV`).

### Fase 3: Búsqueda Inteligente por Ideas y Lectura en Voz Alta

* **Objetivo:** Añadir funciones avanzadas de alto valor manteniendo la interfaz igual de simple y accesible.

* **Entregables:**

  * Buscador capaz de encontrar pasajes relacionados aunque el usuario no recuerde las palabras exactas, operando de forma silenciosa y local.

  * Asistente opcional de lectura (*"Explicar este párrafo"* o *"Resumir capítulo"*) con botones claros y directos.

  * Modo de lectura en voz alta (`TTS`) con resaltado suave del texto que se está leyendo.

### Fase 4: Sincronización Multi-dispositivo y Pulido Final

* **Objetivo:** Permitir continuar la lectura en cualquier dispositivo con total transparencia.

* **Entregables:**

  * Inicio de sesión opcional en un clic y sincronización automática en segundo plano de progreso y notas.

  * Soporte adicional para cómics/manga (`CBZ`/`CBR`) y documentos de texto (`TXT`/`MD`).

  * Pruebas de usabilidad con usuarios sin experiencia técnica para refinar textos, botones y fluidez general.

## 10. Análisis de Riesgos y Mitigación

| Riesgo | Impacto | Probabilidad | Estrategia de Mitigación | 
| ----- | ----- | ----- | ----- | 
| **Que la app se sienta compleja o intimidante para usuarios comunes** | Alto | Media | Aplicar diseño minimalista, ocultar opciones avanzadas tras menús secundarios, usar lenguaje cotidiano y validar la interfaz con pruebas de usabilidad reales. | 
| **Lentitud al abrir libros PDF grandes con muchas imágenes** | Alto | Media | Cargar únicamente las páginas cercanas a la vista actual ($\pm 3$ páginas) y optimizar la memoria automáticamente sin intervención del usuario. | 
| **Fatiga visual por cambios bruscos de brillo o imágenes muy blancas de noche** | Medio | Media | Aplicar transiciones suaves en el filtro de luz cálida y reducir automáticamente el brillo de ilustraciones cuando el modo nocturno esté activo. | 
| **Desorden de subrayados al cambiar el tamaño de letra en EPUB** | Medio | Alta | Vincular cada subrayado a la estructura interna del texto (`EPUB CFI`) para que siempre permanezca exactamente sobre las mismas palabras sin importar el tamaño de pantalla o letra. | 
| **Consumo excesivo de batería por funciones inteligentes en segundo plano** | Medio | Media | Ejecutar la preparación de búsqueda inteligente de forma ligera y pausarla automáticamente si el dispositivo tiene poca batería. | 

## 11. Criterios de Aceptación y Métricas de Éxito

1. **Facilidad de Uso Comprobada:** Un usuario nuevo sin experiencia técnica logra importar un libro, activar la luz cálida, subrayar una frase y encontrarla después en menos de `2 minutos` sin necesidad de manuales.

2. **Calidad Visual Profesional:** Interfaz libre de errores visuales, con contraste confortable validado tanto de día como en oscuridad total.

3. **Funcionamiento 100 % Offline:** Todas las funciones esenciales operan con total normalidad sin conexión a internet.

4. **Fluidez Inmediata:** Apertura de libros en menos de `500 ms` y cambio de página instantáneo sin tiempos de espera visibles.
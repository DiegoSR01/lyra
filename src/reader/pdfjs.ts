import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

// El trabajo pesado de PDF.js corre en un hilo aparte para que la interfaz no se trabe.
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export { pdfjs }

/** PDF extraction and rendering boundary for AI reference files. */
const DocumentSourceProcessor = (() => {
    'use strict';

    const PDF_JS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    const PDF_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    function create(options = {}) {
        let pdfjs = options.pdfjs || null;
        let loaderPromise = null;
        const documentRef = options.documentRef || globalThis.document;

        async function ensurePdfJs() {
            if (pdfjs) return pdfjs;
            if (globalThis.window?.pdfjsLib) {
                pdfjs = globalThis.window.pdfjsLib;
                return pdfjs;
            }
            if (!documentRef) throw new Error('No se puede cargar PDF.js fuera de un documento web.');

            if (!loaderPromise) {
                loaderPromise = new Promise((resolve, reject) => {
                    const existing = documentRef.querySelector(`script[src="${PDF_JS_URL}"]`);
                    if (existing) {
                        const onError = () => {
                            existing.remove?.();
                            loaderPromise = null;
                            reject(new Error('No se pudo cargar PDF.js'));
                        };
                        existing.addEventListener('load', resolve, { once: true });
                        existing.addEventListener('error', onError, { once: true });
                        return;
                    }
                    const script = documentRef.createElement('script');
                    script.src = PDF_JS_URL;
                    script.onload = resolve;
                    script.onerror = () => {
                        script.remove?.();
                        loaderPromise = null;
                        reject(new Error('No se pudo cargar PDF.js'));
                    };
                    documentRef.head.appendChild(script);
                });
            }

            try {
                await loaderPromise;
            } catch (error) {
                loaderPromise = null;
                throw error;
            }

            pdfjs = globalThis.window?.pdfjsLib;
            if (!pdfjs) {
                loaderPromise = null;
                throw new Error('PDF.js no quedó disponible después de cargar el script.');
            }
            pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
            return pdfjs;
        }

        async function extractText(arrayBuffer, maxCharacters = 30000) {
            const library = await ensurePdfJs();
            const pdf = await library.getDocument({ data: arrayBuffer }).promise;
            try {
                const pages = [];
                let totalLength = 0;
                for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
                    const page = await pdf.getPage(pageNumber);
                    const textContent = await page.getTextContent();
                    const text = textContent.items.map(item => item.str).join(' ');
                    const chunk = `--- PÁGINA ${pageNumber} ---\n${text}`;
                    pages.push(chunk);
                    totalLength += chunk.length + 1;
                    if (totalLength >= maxCharacters) break;
                }
                return pages.join('\n').trim().slice(0, maxCharacters);
            } finally {
                if (typeof pdf?.destroy === 'function') {
                    await pdf.destroy();
                }
            }
        }

        async function renderImages(arrayBuffer, maxPages = 4) {
            const library = await ensurePdfJs();
            const pdf = await library.getDocument({ data: arrayBuffer }).promise;
            try {
                const images = [];
                const pageCount = Math.min(pdf.numPages, maxPages);

                for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
                    try {
                        const page = await pdf.getPage(pageNumber);
                        const viewport = page.getViewport({ scale: 1.2 });
                        const canvas = documentRef.createElement('canvas');
                        const context = canvas.getContext('2d');
                        canvas.width = viewport.width;
                        canvas.height = viewport.height;
                        await page.render({ canvasContext: context, viewport }).promise;
                        images.push({
                            base64: canvas.toDataURL('image/jpeg', 0.8).split(',')[1],
                            type: 'image/jpeg'
                        });
                    } catch (error) {
                        console.error(`[PDF Render Page Error] No se pudo renderizar la página ${pageNumber}`, error);
                    }
                }
                return images;
            } finally {
                if (typeof pdf?.destroy === 'function') {
                    await pdf.destroy();
                }
            }
        }

        return { extractText, renderImages };
    }

    let defaultProcessor = null;
    function current() {
        if (!defaultProcessor) defaultProcessor = create();
        return defaultProcessor;
    }

    return {
        create,
        extractText: (buffer, limit) => current().extractText(buffer, limit),
        renderImages: (buffer, maxPages) => current().renderImages(buffer, maxPages)
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = DocumentSourceProcessor;
if (typeof window !== 'undefined') window.DocumentSourceProcessor = DocumentSourceProcessor;

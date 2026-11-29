
import * as pdfjsLib from
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";

/* PDF Reader Variables */

let pdfDocument = null;
let currentPage = 1;
let zoom = 1;
let rendering = false;

const canvas = document.getElementById("pdfCanvas");
const context = canvas.getContext("2d");

const message = document.getElementById("pdfReaderMessage");
const previousButton = document.getElementById("pdfPrevious");
const nextButton = document.getElementById("pdfNext");
const zoomInButton = document.getElementById("zoomIn");
const zoomOutButton = document.getElementById("zoomOut");
const saveButton = document.getElementById("savePdfProgress");

const params = new URLSearchParams(window.location.search);
const pdfId = Number(params.get("id"));

const progressKey = "readEasyPdfProgress_" + pdfId;

/* Update Controls */

function updateControls() {
    previousButton.disabled =
        !pdfDocument || rendering || currentPage <= 1;

    nextButton.disabled =
        !pdfDocument || rendering ||
        currentPage >= pdfDocument.numPages;

    zoomInButton.disabled =
        !pdfDocument || rendering || zoom >= 3;

    zoomOutButton.disabled =
        !pdfDocument || rendering || zoom <= 0.5;

    saveButton.disabled = !pdfDocument || rendering;
}

/* Load PDF from Database */

async function loadPdf() {

    try {
        message.textContent = "Loading PDF...";

        const pdfs = await getPdfs();

        const selectedPdf = pdfs.find(
            pdf => pdf.id === pdfId
        );

        if (!selectedPdf) {
            message.textContent = "PDF not found in your library.";
            return;
        }

        document.getElementById("pdfTitle").textContent =
            selectedPdf.name;

        const fileData = await selectedPdf.file.arrayBuffer();

        pdfDocument = await pdfjsLib.getDocument({
            data: fileData
        }).promise;

        const savedPage = Number(
            localStorage.getItem(progressKey)
        );

        if (Number.isInteger(savedPage) && savedPage > 0) {
            currentPage = Math.min(
                savedPage,
                pdfDocument.numPages
            );
        }

        await renderPage();

    } catch (error) {
        message.textContent =
            "Unable to open this PDF.";

        console.error(error);
    }

    updateControls();
}

/* Display PDF Page */

async function renderPage() {

    if (!pdfDocument || rendering) return;

    rendering = true;
    updateControls();

    try {
        const page = await pdfDocument.getPage(currentPage);

        const original = page.getViewport({ scale: 1 });

        const viewer = document.querySelector(".pdf-viewer");

        const availableWidth = Math.max(
            200, viewer.clientWidth - 40
        );

        const fitScale = availableWidth / original.width;

        const viewport = page.getViewport({
            scale: fitScale * zoom
        });

        const pixelRatio = window.devicePixelRatio || 1;

        canvas.width = Math.ceil(viewport.width * pixelRatio);
        canvas.height = Math.ceil(viewport.height * pixelRatio);

        canvas.style.width = viewport.width + "px";
        canvas.style.height = viewport.height + "px";

        await page.render({
            canvasContext: context,
            viewport: viewport,
            transform: [
                pixelRatio, 0, 0,
                pixelRatio, 0, 0
            ]
        }).promise;

        document.getElementById("pdfPageNumber").textContent =
            "Page " + currentPage +
            " of " + pdfDocument.numPages;

        message.textContent = "";

    } catch (error) {
        message.textContent = "Unable to display this page.";
        console.error(error);
    } finally {
        rendering = false;
        updateControls();
    }
}

/* Previous Page */

previousButton.addEventListener("click", async function() {

    if (!pdfDocument || rendering || currentPage <= 1) return;

    currentPage--;
    await renderPage();
});

/* Next Page */

nextButton.addEventListener("click", async function() {

    if (!pdfDocument || rendering ||
        currentPage >= pdfDocument.numPages) return;

    currentPage++;
    await renderPage();
});

/* Zoom In */

zoomInButton.addEventListener("click", async function() {

    if (!pdfDocument || rendering) return;

    zoom = Math.min(zoom + 0.25, 3);

    await renderPage();
});

/* Zoom Out */

zoomOutButton.addEventListener("click", async function() {

    if (!pdfDocument || rendering) return;

    zoom = Math.max(zoom - 0.25, 0.5);

    await renderPage();
});

/* Dark Mode */

const darkButton = document.getElementById("pdfDarkMode");

function updateTheme(isDark) {

    document.body.classList.toggle("dark-mode", isDark);

    darkButton.textContent =
        isDark ? "Light Mode" : "Dark Mode";

    darkButton.setAttribute(
        "aria-pressed", String(isDark)
    );
}

darkButton.addEventListener("click", function() {

    const isDark =
        !document.body.classList.contains("dark-mode");

    updateTheme(isDark);
});

/* Apply Saved Theme */

updateTheme(
    localStorage.getItem("readEasyTheme") === "dark"
);

/* Save Reading Progress */

saveButton.addEventListener("click", function() {

    if (!pdfDocument || rendering) return;

    localStorage.setItem(progressKey, currentPage);

    message.textContent =
        "Reading progress saved at page " + currentPage + "!";
});

/* Start PDF Reader */

updateControls();
loadPdf();

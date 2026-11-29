
const loginForm = document.getElementById("loginForm");
const guestButton = document.getElementById("guestButton");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();
        window.location.href = "library.html";
    });
}

if (guestButton) {
    guestButton.addEventListener("click", function() {
        window.location.href = "library.html";
    });
}


/* Book Search */

const searchInput = document.getElementById("search");
const bookCards = document.querySelectorAll(".book-card");

if (searchInput) {
    searchInput.addEventListener("input", function() {
        const searchText = searchInput.value.toLowerCase().trim();

        bookCards.forEach(function(book) {
            const bookText = book.textContent.toLowerCase();

            if (bookText.includes(searchText)) {
                book.style.display = "flex";
            } else {
                book.style.display = "none";
            }
        });
    });
}

/* Open Selected Book */

const readButtons = document.querySelectorAll(".book-card button");

readButtons.forEach(function(button, index) {
    button.addEventListener("click", function() {
        window.location.href = "reader.html?book=" + index;
    });
});

/* Book Collection */

const books = [
    {
        title: "Alice in Wonderland",
        author: "Lewis Carroll",
        chapter: "Down the Rabbit-Hole",
        pages: [
            "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do.",
            
            "So she was considering in her own mind whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies.",
            
            "Suddenly a White Rabbit with pink eyes ran close by her."
        ]
    },
    {
        title: "The Secret Garden",
        author: "Frances Hodgson Burnett",
        chapter: "There Is No One Left",
        pages: [
            "When Mary Lennox was sent to Misselthwaite Manor to live with her uncle everybody said she was the most disagreeable-looking child ever seen.",
            
            "She had a little thin face and a little thin body, thin light hair and a sour expression.",
            
            "Her hair was yellow, and her face was yellow because she had been born in India and had always been ill in one way or another."
        ]
    },
    {
        title: "Treasure Island",
        author: "Robert Louis Stevenson",
        chapter: "The Old Sea-dog at the Admiral Benbow",
        pages: [
            "Squire Trelawney, Dr. Livesey, and the rest of these gentlemen having asked me to write down the whole particulars about Treasure Island.",
            
            "I take up my pen in the year of grace 17— and go back to the time when my father kept the Admiral Benbow inn.",
            
            "I remember him as if it were yesterday, as he came plodding to the inn door, his sea-chest following behind him in a hand-barrow."
        ]
    }
];

/* Reading Page */

const bookContent = document.getElementById("bookContent");

if (bookContent) {

    const params = new URLSearchParams(window.location.search);
    const requestedBook = Number(params.get("book"));
    const bookIndex = books[requestedBook] ? requestedBook : 0;
    const book = books[bookIndex];

    let currentPage = 0;
   let fontSize = Number(localStorage.getItem("readEasyFont")) || 22;

bookContent.style.fontSize = fontSize + "px";

if (localStorage.getItem("readEasyTheme") === "dark") {
    document.body.classList.add("dark-mode");

    document.getElementById("darkMode").textContent = "Light Mode";

    document.getElementById("darkMode").setAttribute("aria-pressed", "true");
}

    const previousButton = document.getElementById("previousPage");
    const nextButton = document.getElementById("nextPage");
    const readerMessage = document.getElementById("readerMessage");

    document.getElementById("bookTitle").textContent = book.title;
    document.getElementById("bookAuthor").textContent = book.author;
    document.getElementById("chapterTitle").textContent = book.chapter;

    /* Load Saved Progress */

    const progressKey = "readEasyProgress_" + bookIndex;
    const savedPage = localStorage.getItem(progressKey);

    if (savedPage !== null) {
        currentPage = Math.max(0, Math.min(
            book.pages.length - 1,
            Number(savedPage) || 0
        ));
    }

    /* Display Current Page */

    function displayPage() {
        displayHighlights();

        document.getElementById("pageNumber").textContent =
            "Page " + (currentPage + 1) + " of " + book.pages.length;

        previousButton.disabled = currentPage === 0;
        nextButton.disabled = currentPage === book.pages.length - 1;

        readerMessage.textContent = "";
    }

    /* Next Page */

    nextButton.addEventListener("click", function() {
        if (currentPage < book.pages.length - 1) {
            currentPage++;
            displayPage();
        }
    });

    /* Previous Page */

    previousButton.addEventListener("click", function() {
        if (currentPage > 0) {
            currentPage--;
            displayPage();
        }
    });

    /* Increase Font Size */

    document.getElementById("increaseFont").addEventListener("click", function() {
        fontSize = Math.min(fontSize + 2, 40);
        bookContent.style.fontSize = fontSize + "px";
    });

    /* Decrease Font Size */

    document.getElementById("decreaseFont").addEventListener("click", function() {
        fontSize = Math.max(fontSize - 2, 16);
        bookContent.style.fontSize = fontSize + "px";
    });

    /* Dark Mode */

    document.getElementById("darkMode").addEventListener("click", function() {
        const isDark = document.body.classList.toggle("dark-mode");

        this.textContent = isDark ? "Light Mode" : "Dark Mode";
        this.setAttribute("aria-pressed", String(isDark));
    });

   
/* Save Reading Progress */

document.getElementById("bookmark").addEventListener("click", function() {
    localStorage.setItem(progressKey, currentPage);

    readerMessage.textContent =
        "Reading progress saved successfully!";
});

/* Bookmark Page */

const bookmarkButton = document.getElementById("bookmarkButton");
const savedItemMessage = document.getElementById("savedItemMessage");

if (bookmarkButton) {

    bookmarkButton.addEventListener("click", function() {

        const bookmarks = JSON.parse(
            localStorage.getItem("readEasyBookmarks") || "[]"
        );

        const alreadySaved = bookmarks.some(function(item) {
            return item.bookIndex === bookIndex &&
                   item.page === currentPage;
        });

        if (alreadySaved) {
            savedItemMessage.textContent =
                "This page is already bookmarked.";
            return;
        }

        bookmarks.push({
            id: crypto.randomUUID(),
            bookIndex: bookIndex,
            title: book.title,
            author: book.author,
            chapter: book.chapter,
            page: currentPage,
            preview: book.pages[currentPage],
            date: new Date().toISOString()
        });

        localStorage.setItem(
            "readEasyBookmarks",
            JSON.stringify(bookmarks)
        );

        savedItemMessage.textContent =
            "Page " + (currentPage + 1) + " bookmarked successfully!";
    });
}

/* Text Highlighting */

const highlightButton = document.getElementById("highlightButton");

let selectedHighlight = null;

function getHighlights() {
    return JSON.parse(
        localStorage.getItem("readEasyHighlights") || "[]"
    );
}

/* Remember Selected Text */

document.addEventListener("selectionchange", function() {

    const selection = window.getSelection();

    if (!selection || selection.isCollapsed ||
        selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);

    if (!bookContent.contains(range.startContainer) ||
        !bookContent.contains(range.endContainer)) return;

    const before = range.cloneRange();

    before.selectNodeContents(bookContent);
    before.setEnd(range.startContainer, range.startOffset);

    const start = before.toString().length;
    const selectedText = range.toString();

    selectedHighlight = {
        page: currentPage,
        text: selectedText,
        start: start,
        end: start + selectedText.length
    };
});

/* Save Highlight */

if (highlightButton) {

    highlightButton.addEventListener("click", function() {

        if (!selectedHighlight ||
            selectedHighlight.page !== currentPage ||
            !selectedHighlight.text.trim()) {

            savedItemMessage.textContent =
                "Please select some text first.";

            return;
        }

        const highlights = getHighlights();

        const overlaps = highlights.some(function(item) {
            return item.bookIndex === bookIndex &&
                   item.page === currentPage &&
                   item.start < selectedHighlight.end &&
                   item.end > selectedHighlight.start;
        });

        if (overlaps) {
            savedItemMessage.textContent =
                "This text overlaps an existing highlight.";
            return;
        }

        highlights.push({
            id: crypto.randomUUID(),
            bookIndex: bookIndex,
            title: book.title,
            author: book.author,
            chapter: book.chapter,
            page: currentPage,
            text: selectedHighlight.text,
            start: selectedHighlight.start,
            end: selectedHighlight.end,
            date: new Date().toISOString()
        });

        localStorage.setItem(
            "readEasyHighlights",
            JSON.stringify(highlights)
        );

        window.getSelection().removeAllRanges();

        displayHighlights();

        savedItemMessage.textContent =
            "Highlight saved successfully!";
    });
}

/* Display Saved Highlights */

function displayHighlights() {

    selectedHighlight = null;

    const pageText = book.pages[currentPage];

    const highlights = getHighlights()
        .filter(function(item) {
            return item.bookIndex === bookIndex &&
                   item.page === currentPage;
        })
        .sort(function(a, b) {
            return a.start - b.start;
        });

    bookContent.textContent = "";

    let position = 0;

    highlights.forEach(function(item) {

        bookContent.appendChild(
            document.createTextNode(
                pageText.slice(position, item.start)
            )
        );

        const mark = document.createElement("mark");

        mark.className = "saved-highlight";

        mark.textContent =
            pageText.slice(item.start, item.end);

        bookContent.appendChild(mark);

        position = item.end;
    });

    bookContent.appendChild(
        document.createTextNode(
            pageText.slice(position)
        )
    );
}

/* Open Page from Saved Items */

if (params.has("page")) {

    const requestedPage = Number(params.get("page"));

    if (Number.isInteger(requestedPage)) {
        currentPage = Math.max(
            0,
            Math.min(book.pages.length - 1, requestedPage)
        );
    }
}

displayPage();

}

/* Reading Settings */

const fontPreference = document.getElementById("fontPreference");
const themePreference = document.getElementById("themePreference");
const settingsPreview = document.getElementById("settingsPreview");

if (fontPreference && themePreference && settingsPreview) {

    const settingsMessage = document.getElementById("settingsMessage");

    fontPreference.value =
        localStorage.getItem("readEasyFont") || "22";

    themePreference.value =
        localStorage.getItem("readEasyTheme") || "light";

    function updatePreview() {
        settingsPreview.style.fontSize =
            fontPreference.value + "px";

        if (themePreference.value === "dark") {
            settingsPreview.style.backgroundColor = "#242424";
            settingsPreview.style.color = "#ffffff";
        } else {
            settingsPreview.style.backgroundColor = "#edf2f7";
            settingsPreview.style.color = "#1e293b";
        }
    }

    fontPreference.addEventListener("change", updatePreview);
    themePreference.addEventListener("change", updatePreview);

    document.getElementById("saveSettings").addEventListener("click", function() {

        localStorage.setItem("readEasyFont", fontPreference.value);
        localStorage.setItem("readEasyTheme", themePreference.value);

        settingsMessage.textContent = "Settings saved successfully!";
    });

    document.getElementById("resetSettings").addEventListener("click", function() {

        fontPreference.value = "22";
        themePreference.value = "light";

        localStorage.removeItem("readEasyFont");
        localStorage.removeItem("readEasyTheme");

        updatePreview();

        settingsMessage.textContent = "Default settings restored.";
    });

    updatePreview();
}
/* Search Feedback */

if (searchInput) {
    searchInput.addEventListener("input", function() {
        const visibleBooks = Array.from(bookCards).filter(
            book => book.style.display !== "none"
        );

        document.getElementById("noResults").hidden =
            visibleBooks.length > 0;
    });
}

/* PDF Library Database */

function openPdfDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("ReadEasyPDFs", 1);

        request.onupgradeneeded = function() {
            const db = request.result;

            if (!db.objectStoreNames.contains("pdfs")) {
                db.createObjectStore("pdfs", {
                    keyPath: "id",
                    autoIncrement: true
                });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

/* Save PDF */

async function savePdf(file) {
    const db = await openPdfDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("pdfs", "readwrite");

        transaction.objectStore("pdfs").add({
            name: file.name,
            file: file,
            size: file.size,
            date: new Date().toISOString()
        });

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

/* Retrieve PDFs */

async function getPdfs() {
    const db = await openPdfDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("pdfs", "readonly");
        const request = transaction.objectStore("pdfs").getAll();

        request.onsuccess = () => {
            db.close();
            resolve(request.result);
        };

        request.onerror = () => {
            db.close();
            reject(request.error);
        };
    });
}

/* Remove PDF */

async function removePdf(id) {
    const db = await openPdfDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("pdfs", "readwrite");

        transaction.objectStore("pdfs").delete(id);

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

/* PDF Library Interface */

const pdfUpload = document.getElementById("pdfUpload");
const addPdfButton = document.getElementById("addPdfButton");
const pdfList = document.getElementById("pdfList");
const pdfMessage = document.getElementById("pdfMessage");

if (pdfUpload && addPdfButton && pdfList) {

    addPdfButton.addEventListener("click", function() {
        pdfUpload.click();
    });

    pdfUpload.addEventListener("change", async function() {

        const file = pdfUpload.files[0];

        if (!file) return;

        if (!file.name.toLowerCase().endsWith(".pdf")) {
            pdfMessage.textContent = "Please select a PDF file.";
            pdfUpload.value = "";
            return;
        }

        try {
            pdfMessage.textContent = "Adding your PDF...";

            await savePdf(file);
            await displayPdfs();

            pdfMessage.textContent = "PDF added successfully!";
        } catch (error) {
            pdfMessage.textContent = "Unable to save PDF.";
            console.error(error);
        }

        pdfUpload.value = "";
    });

    async function displayPdfs() {

        const pdfs = await getPdfs();

        pdfList.innerHTML = "";

        if (pdfs.length === 0) {
            pdfList.textContent = "No PDFs added yet.";
            return;
        }

        pdfs.forEach(function(pdf) {

            const card = document.createElement("article");
            card.className = "pdf-card";

            const title = document.createElement("h3");
            title.textContent = "📄 " + pdf.name;

            const details = document.createElement("p");
            details.textContent =
                (pdf.size / 1024 / 1024).toFixed(2) + " MB";

            const actions = document.createElement("div");
            actions.className = "pdf-actions";

            const readButton = document.createElement("button");
            readButton.textContent = "Read PDF";

            readButton.addEventListener("click", function() {
                window.location.href =
                    "pdf-reader.html?id=" + pdf.id;
            });

            const removeButton = document.createElement("button");
            removeButton.textContent = "Remove PDF";
            removeButton.className = "remove-pdf";

            removeButton.addEventListener("click", async function() {

                if (confirm("Remove this PDF from your library?")) {
                    try {
                        await removePdf(pdf.id);
                        await displayPdfs();

                        pdfMessage.textContent = "PDF removed.";
                    } catch (error) {
                        pdfMessage.textContent = "Unable to remove PDF.";
                    }
                }
            });

            actions.append(readButton, removeButton);
            card.append(title, details, actions);
            pdfList.appendChild(card);
        });
    }

    displayPdfs().catch(function(error) {
        pdfMessage.textContent = "Unable to load PDF library.";
        console.error(error);
    });
}

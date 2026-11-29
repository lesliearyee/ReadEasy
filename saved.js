
/* Saved Items */

const bookmarkList = document.getElementById("bookmarkList");
const highlightList = document.getElementById("highlightList");
const savedMessage = document.getElementById("savedMessage");

/* Retrieve Saved Items */

function getSavedItems(key) {
    return JSON.parse(localStorage.getItem(key) || "[]");
}

/* Display Saved Items */

function displaySavedItems() {

    displayItems(
        "readEasyBookmarks",
        bookmarkList,
        "bookmark"
    );

    displayItems(
        "readEasyHighlights",
        highlightList,
        "highlight"
    );
}

function displayItems(key, container, type) {

    const items = getSavedItems(key);

    container.innerHTML = "";

    if (items.length === 0) {

        const empty = document.createElement("p");

        empty.textContent = "No saved " + type + "s yet.";

        container.appendChild(empty);

        return;
    }

    items.sort(function(a, b) {
        return new Date(b.date) - new Date(a.date);
    });

    items.forEach(function(item) {

        const card = document.createElement("article");
        card.className = "saved-card";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const author = document.createElement("p");
        author.textContent = item.author;

        const page = document.createElement("p");
        page.textContent = "Page " + (item.page + 1);

        const preview = document.createElement("p");

        preview.className = type === "highlight"
            ? "highlight-preview"
            : "bookmark-preview";

        preview.textContent = type === "highlight"
            ? item.text
            : item.preview;

        const actions = document.createElement("div");
        actions.className = "saved-actions";

        /* Open Saved Page */

        const openButton = document.createElement("button");
        openButton.textContent = "Go to Page";

        openButton.addEventListener("click", function() {

            window.location.href =
                "reader.html?book=" + item.bookIndex +
                "&page=" + item.page;
        });

        /* Remove Saved Item */

        const removeButton = document.createElement("button");
        removeButton.textContent = "Remove";
        removeButton.className = "remove-saved";

        removeButton.addEventListener("click", function() {

            if (!confirm("Remove this " + type + "?")) {
                return;
            }

            const updatedItems = getSavedItems(key)
                .filter(function(savedItem) {
                    return savedItem.id !== item.id;
                });

            localStorage.setItem(
                key,
                JSON.stringify(updatedItems)
            );

            displaySavedItems();

            savedMessage.textContent =
                type.charAt(0).toUpperCase() +
                type.slice(1) +
                " removed successfully!";
        });

        actions.append(openButton, removeButton);

        card.append(
            title,
            author,
            page,
            preview,
            actions
        );

        container.appendChild(card);
    });
}

/* Load Saved Items */

displaySavedItems();

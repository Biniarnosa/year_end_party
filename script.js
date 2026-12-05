
// Welcome popup
function closePopup() {
    document.getElementById("welcomePopup").style.display = "none";
}

// Family messages - temporary local storage
function postMessage() {
    const name = document.getElementById("name").value.trim();
    const message = document.getElementById("message").value.trim();
    const status = document.getElementById("status");

    if (!name || !message) {
        status.textContent = "Please enter your name and message.";
        return;
    }

    const messages = JSON.parse(
        localStorage.getItem("pagaduanMessages") || "[]"
    );

    messages.unshift({
        name: name,
        message: message,
        date: new Date().toLocaleString()
    });

    localStorage.setItem(
        "pagaduanMessages",
        JSON.stringify(messages)
    );

    document.getElementById("name").value = "";
    document.getElementById("message").value = "";

    status.textContent = "Your message has been posted! 💚";

    displayMessages();
}

// Display saved messages
function displayMessages() {
    const messages = JSON.parse(
        localStorage.getItem("pagaduanMessages") || "[]"
    );

    const list = document.getElementById("messageList");

    if (messages.length === 0) {
        list.innerHTML = '<p class="empty">Be the first to leave a family message! 💌</p>';
        return;
    }

    list.innerHTML = "";

    messages.forEach(item => {
        const card = document.createElement("div");
        card.className = "message";

        const author = document.createElement("strong");
        author.textContent = item.name;

        const content = document.createElement("p");
        content.textContent = item.message;

        const date = document.createElement("small");
        date.textContent = item.date;

        card.append(author, content, date);
        list.appendChild(card);
    });
}

displayMessages();

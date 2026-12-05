
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
    getAuth,
    signInAnonymously,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";


// FIREBASE CONFIGURATION
const firebaseConfig = {
    apiKey: "AIzaSyAvrDFG5ZsDafUpDVorDy0QQepDZ20nkZY",
    authDomain: "pagaduan-family-party.firebaseapp.com",
    projectId: "pagaduan-family-party",
    storageBucket: "pagaduan-family-party.firebasestorage.app",
    messagingSenderId: "1040595620794",
    appId: "1:1040595620794:web:722774a6b445668752c383",
    measurementId: "G-6H5FC787WQ"
};


// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const messagesRef = collection(db, "messages");

let currentUser = null;
let stopMessagesListener = null;

let allFamilyMessages = [];
let currentMessagePage = 1;

const messagesPerPage = 5;


// WELCOME POPUP
window.closePopup = function () {
    const popup = document.getElementById("welcomePopup");

    if (popup) {
        popup.style.display = "none";
    }
};


// STATUS
function setStatus(message) {
    document.getElementById("status").textContent = message;
}


// ANONYMOUS AUTHENTICATION
onAuthStateChanged(auth, async (user) => {

    if (user) {
        currentUser = user;

        setStatus("Connected to the family message wall! 💚");

        startMessagesListener();

    } else {
        currentUser = null;

        try {
            await signInAnonymously(auth);
        } catch (error) {
            console.error("Authentication error:", error);

            setStatus(
                "Unable to connect. Please enable Anonymous Authentication in Firebase."
            );
        }
    }
});


// POST FAMILY MESSAGE
window.postMessage = async function () {

    const nameInput = document.getElementById("name");
    const messageInput = document.getElementById("message");
    const postButton = document.getElementById("postButton");

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || !message) {
        setStatus("Please enter your name and message.");
        return;
    }

    if (name.length > 50 || message.length > 500) {
        setStatus("Name limit: 50 characters. Message limit: 500 characters.");
        return;
    }

    if (!currentUser) {
        setStatus("Connecting to Firebase. Please wait...");
        return;
    }

    postButton.disabled = true;
    setStatus("Posting your message...");

    try {

        await addDoc(messagesRef, {
            name: name,
            message: message,
            createdAt: serverTimestamp()
        });

        nameInput.value = "";
        messageInput.value = "";

        // Return to first page to show the newest message.
        currentMessagePage = 1;

        setStatus("Your message has been posted! 💚");

    } catch (error) {

        console.error("Posting error:", error);

        setStatus(
            "Unable to post. Check your Firestore rules and internet connection."
        );

    } finally {
        postButton.disabled = false;
    }
};


// REAL-TIME FIRESTORE LISTENER
function startMessagesListener() {

    if (stopMessagesListener) return;

    const messagesQuery = query(
        messagesRef,
        orderBy("createdAt", "desc")
    );

    stopMessagesListener = onSnapshot(
        messagesQuery,

        (snapshot) => {

            allFamilyMessages = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            const totalPages = Math.max(
                1,
                Math.ceil(allFamilyMessages.length / messagesPerPage)
            );

            if (currentMessagePage > totalPages) {
                currentMessagePage = totalPages;
            }

            displayMessages();
        },

        (error) => {

            console.error("Firestore error:", error);

            document.getElementById("messageList").textContent =
                "Unable to load messages. Please check your Firebase settings.";
        }
    );
}


// DISPLAY FIVE MESSAGES PER PAGE
function displayMessages() {

    const list = document.getElementById("messageList");

    list.replaceChildren();

    const totalMessages = allFamilyMessages.length;

    const totalPages = Math.max(
        1,
        Math.ceil(totalMessages / messagesPerPage)
    );

    if (totalMessages === 0) {

        const empty = document.createElement("p");

        empty.className = "empty";
        empty.textContent =
            "Be the first to leave a family message! 💌";

        list.appendChild(empty);

        return;
    }

    const startIndex =
        (currentMessagePage - 1) * messagesPerPage;

    const currentMessages = allFamilyMessages.slice(
        startIndex,
        startIndex + messagesPerPage
    );


    // MESSAGE CARD GRID
    const grid = document.createElement("div");

    grid.className = "family-message-grid";

    currentMessages.forEach(item => {

        const card = document.createElement("div");

        card.className = "family-message-card";

        const author = document.createElement("strong");

        author.textContent = "💚 " + (item.name || "Family Member");

        const content = document.createElement("p");

        content.textContent = item.message || "";

        const date = document.createElement("small");

        date.textContent = item.createdAt
            ? item.createdAt.toDate().toLocaleString()
            : "Just now";

        card.append(author, content, date);

        grid.appendChild(card);
    });

    list.appendChild(grid);


    // PAGINATION
    const pagination = document.createElement("div");

    pagination.className = "message-pagination";

    const info = document.createElement("span");

    info.textContent =
        `Showing ${startIndex + 1}-${Math.min(
            startIndex + messagesPerPage,
            totalMessages
        )} of ${totalMessages} messages`;


    const controls = document.createElement("div");

    controls.className = "pagination-buttons";


    // PREVIOUS BUTTON
    const previous = document.createElement("button");

    previous.textContent = "← Previous";

    previous.disabled = currentMessagePage === 1;

    previous.onclick = () => {

        if (currentMessagePage > 1) {

            currentMessagePage--;

            displayMessages();
        }
    };


    // NEXT BUTTON
    const next = document.createElement("button");

    next.textContent = "Next →";

    next.disabled = currentMessagePage >= totalPages;

    next.onclick = () => {

        if (currentMessagePage < totalPages) {

            currentMessagePage++;

            displayMessages();
        }
    };


    controls.append(previous, next);

    pagination.append(info, controls);

    list.appendChild(pagination);
}


// Import Firebase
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


// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAvrDFG5ZsDafUpDVorDy0QQepDZ20nkZY",
    authDomain: "pagaduan-family-party.firebaseapp.com",
    projectId: "pagaduan-family-party",
    storageBucket: "pagaduan-family-party.firebasestorage.app",
    messagingSenderId: "1040595620794",
    appId: "1:1040595620794:web:722774a6b445668752c383",
    measurementId: "G-6H5FC787WQ"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);


// References
const messagesCollection = collection(db, "messages");

let currentUser = null;


// Welcome popup
window.closePopup = function () {
    document.getElementById("welcomePopup").style.display = "none";
};


// Anonymous authentication
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        document.getElementById("status").textContent =
            "You're connected! You can now post a message. 💚";
    } else {
        signInAnonymously(auth).catch((error) => {
            console.error("Authentication error:", error);
            document.getElementById("status").textContent =
                "Unable to connect. Please refresh the page.";
        });
    }
});


// Post family message
window.postMessage = async function () {

    const nameInput = document.getElementById("name");
    const messageInput = document.getElementById("message");
    const status = document.getElementById("status");

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || !message) {
        status.textContent = "Please enter your name and message.";
        return;
    }

    if (name.length > 50 || message.length > 500) {
        status.textContent =
            "Name must be 50 characters or less and message 500 characters or less.";
        return;
    }

    if (!currentUser) {
        status.textContent = "Connecting to Firebase. Please wait...";
        return;
    }

    status.textContent = "Posting your message...";

    try {
        await addDoc(messagesCollection, {
            name: name,
            message: message,
            createdAt: serverTimestamp()
        });

        nameInput.value = "";
        messageInput.value = "";

        status.textContent = "Your message has been posted! 💚";

    } catch (error) {
        console.error("Error posting message:", error);
        status.textContent =
            "Unable to post your message. Please try again.";
    }
};


// Display messages from Firestore in real time
function displayMessages() {

    const list = document.getElementById("messageList");

    const messagesQuery = query(
        messagesCollection,
        orderBy("createdAt", "desc")
    );

    onSnapshot(messagesQuery, (snapshot) => {

        if (snapshot.empty) {
            list.innerHTML =
                '<p class="empty">Be the first to leave a family message! 💌</p>';
            return;
        }

        list.innerHTML = "";

        snapshot.forEach((documentSnapshot) => {

            const item = documentSnapshot.data();

            const card = document.createElement("div");
            card.className = "message";

            const author = document.createElement("strong");
            author.textContent = item.name;

            const content = document.createElement("p");
            content.textContent = item.message;

            const date = document.createElement("small");

            if (item.createdAt) {
                date.textContent =
                    item.createdAt.toDate().toLocaleString();
            } else {
                date.textContent = "Just now";
            }

            card.append(author, content, date);
            list.appendChild(card);
        });

    }, (error) => {
        console.error("Error loading messages:", error);
        list.innerHTML =
            '<p class="empty">Unable to load messages. Please refresh.</p>';
    });
}


// Start listening for family messages
displayMessages();

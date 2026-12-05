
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


// LET'S CELEBRATE BUTTON
window.closePopup = function () {
    const popup = document.getElementById("welcomePopup");

    if (popup) {
        popup.style.display = "none";
    }
};


// STATUS MESSAGE
function setStatus(message) {
    document.getElementById("status").textContent = message;
}


// FIREBASE ANONYMOUS LOGIN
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
            console.error("Login error:", error);

            setStatus(
                "Connection failed. Check Anonymous Authentication in Firebase."
            );
        }
    }
});


// POST MESSAGE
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

        setStatus("Your message has been posted! 💚");

    } catch (error) {

        console.error("Posting error:", error);

        setStatus(
            "Unable to post. Please check your Firestore rules and internet connection."
        );

    } finally {
        postButton.disabled = false;
    }
};


// REAL-TIME SHARED MESSAGE WALL
function startMessagesListener() {

    if (stopMessagesListener) return;

    const messagesQuery = query(
        messagesRef,
        orderBy("createdAt", "desc")
    );

    stopMessagesListener = onSnapshot(
        messagesQuery,

        (snapshot) => {

            const list = document.getElementById("messageList");

            list.replaceChildren();

            if (snapshot.empty) {

                const empty = document.createElement("p");
                empty.className = "empty";
                empty.textContent =
                    "Be the first to leave a family message! 💌";

                list.appendChild(empty);

                return;
            }

            snapshot.forEach((docSnapshot) => {

                const item = docSnapshot.data();

                const card = document.createElement("div");
                card.className = "message";

                const author = document.createElement("strong");
                author.textContent = item.name || "Family member";

                const content = document.createElement("p");
                content.textContent = item.message || "";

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

        },

        (error) => {

            console.error("Loading error:", error);

            document.getElementById("messageList").textContent =
                "Unable to load messages. Please check your Firebase settings.";
        }
    );
}

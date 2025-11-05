import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

// ▼ ここに自分のFirebase情報を貼り付ける ▼
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBXVFnPr5KlrkOpZA5W00rmJZcdIUaSw_Q",
  authDomain: "dougahozonsite-7af94.firebaseapp.com",
  projectId: "dougahozonsite-7af94",
  storageBucket: "dougahozonsite-7af94.firebasestorage.app",
  messagingSenderId: "451793795872",
  appId: "1:451793795872:web:ca7cee424cce0671f17545",
  measurementId: "G-6R8ZR37X8M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
// ▲-----------------------------------------▲

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

const loginBtn = document.getElementById("login-btn");
const logoutBtn = document.getElementById("logout-btn");
const userInfo = document.getElementById("user-info");
const addForm = document.getElementById("add-form");
const addBtn = document.getElementById("add-btn");
const videoContainer = document.getElementById("video-container");
const tagContainer = document.getElementById("tag-container");

let currentUser = null;
let videos = [];

loginBtn.onclick = () => signInWithPopup(auth, provider);
logoutBtn.onclick = () => signOut(auth);

onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    userInfo.innerHTML = `<h3>ようこそ ${user.displayName} さん！</h3>`;
    loginBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
    addForm.style.display = "block";
    await loadVideos();
  } else {
    currentUser = null;
    videos = [];
    userInfo.innerHTML = "<p>ゲストとして閲覧中</p>";
    loginBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
    addForm.style.display = "none";
    renderVideos([]);
    renderTags([]);
  }
});

addBtn.onclick = async () => {
  const title = document.getElementById("title").value.trim();
  const youtubeId = document.getElementById("youtubeId").value.trim();
  const tags = document.getElementById("tags").value.trim().split(/\s+/);
  if (!title || !youtubeId) return alert("タイトルと動画IDは必須です。");

  videos.push({ title, youtubeId, tags });
  await saveVideos();
  renderVideos(videos);
  renderTags(videos);
  document.getElementById("title").value = "";
  document.getElementById("youtubeId").value = "";
  document.getElementById("tags").value = "";
};

async function loadVideos() {
  const userDoc = await getDoc(doc(db, "videos", currentUser.uid));
  videos = userDoc.exists() ? userDoc.data().list : [];
  renderVideos(videos);
  renderTags(videos);
}

async function saveVideos() {
  await setDoc(doc(db, "videos", currentUser.uid), { list: videos });
}

function renderTags(list) {
  const tags = [...new Set(list.flatMap(v => v.tags))];
  tagContainer.innerHTML = "";
  if (!tags.length) return;

  const allBtn = document.createElement("button");
  allBtn.textContent = "すべて";
  allBtn.className = "tag-btn active";
  allBtn.onclick = () => filterVideos(null, allBtn);
  tagContainer.appendChild(allBtn);

  tags.forEach(tag => {
    const btn = document.createElement("button");
    btn.textContent = tag;
    btn.className = "tag-btn";
    btn.onclick = () => filterVideos(tag, btn);
    tagContainer.appendChild(btn);
  });
}

function renderVideos(list) {
  videoContainer.innerHTML = list.map(v => `
    <div class="card">
      <iframe width="100%" height="180" src="https://www.youtube.com/embed/${v.youtubeId}" frameborder="0" allowfullscreen></iframe>
      <h3>${v.title}</h3>
      <p>${v.tags.map(t => `<span>#${t}</span>`).join(" ")}</p>
    </div>
  `).join("");
}

function filterVideos(tag, btn) {
  document.querySelectorAll(".tag-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderVideos(tag ? videos.filter(v => v.tags.includes(tag)) : videos);
}

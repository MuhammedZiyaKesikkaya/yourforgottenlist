// Listem sayfasının mantığı: veriyi okur, localStorage'a kaydeder, kartları çizer.

const STORAGE_KEY = "yfl-items";
const LONG_WAIT_DAYS = 90; // Bu kadar gündür bekleyenler vurgulanır

const statusMessage = document.getElementById("status-message");
const pendingSection = document.getElementById("pending-section");
const doneSection = document.getElementById("done-section");
const pendingList = document.getElementById("pending-list");
const doneList = document.getElementById("done-list");

let types = []; // Tür listesi (sonraki adımda forma bağlanacak)

// ---------- localStorage ----------
function loadSavedItems() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (error) {
    return null; // Bozuk veri varsa yokmuş gibi davran
  }
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// ---------- Veri okuma (fetch + async/await) ----------
async function loadData() {
  const response = await fetch("data.json");
  if (!response.ok) {
    throw new Error("data.json okunamadı (HTTP " + response.status + ")");
  }
  return await response.json();
}

// ---------- Yardımcı fonksiyonlar ----------
function daysSince(dateString) {
  // "2026-03-04" metnini yerel saatte o günün başlangıcına çevir
  const [year, month, day] = dateString.split("-").map(Number);
  const added = new Date(year, month - 1, day);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((today - added) / msPerDay);
}

function describeWait(days) {
  if (days <= 0) return "Bugün eklendi";
  return days + " gündür listede";
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
  statusMessage.hidden = false;
}

function hideStatus() {
  statusMessage.hidden = true;
}

// ---------- Kart oluşturma (createElement) ----------
function createCard(item) {
  const card = document.createElement("article");
  card.classList.add("card", "item-card");

  const title = document.createElement("h3");
  title.textContent = item.title; // textContent: güvenli, HTML olarak yorumlanmaz

  const type = document.createElement("span");
  type.classList.add("badge");
  type.textContent = item.type;

  card.append(title, type);

  if (item.status === "bekliyor") {
    const days = daysSince(item.addedAt);
    const waiting = document.createElement("p");
    waiting.classList.add("waiting");
    waiting.textContent = describeWait(days);
    if (days >= LONG_WAIT_DAYS) {
      waiting.classList.add("waiting-long");
    }
    card.append(waiting);
  } else {
    const result = document.createElement("p");
    result.classList.add("waiting");
    const stars = item.rating ? "★".repeat(item.rating) : "Puanlanmadı";
    result.textContent = "Tüketildi · " + stars;
    card.append(result);
  }

  if (item.tags && item.tags.length > 0) {
    const tagList = document.createElement("ul");
    tagList.classList.add("tag-list");
    item.tags.forEach((tagText) => {
      const tag = document.createElement("li");
      tag.textContent = tagText;
      tagList.append(tag);
    });
    card.append(tagList);
  }

  if (item.note) {
    const note = document.createElement("p");
    note.classList.add("note");
    note.textContent = item.note;
    card.append(note);
  }

  return card;
}

// ---------- Listeyi çizme ----------
function renderList(items) {
  pendingList.replaceChildren();
  doneList.replaceChildren();

  // En uzun süredir bekleyen en üstte: eski tarih = küçük tarih metni
  const pending = items
    .filter((item) => item.status === "bekliyor")
    .sort((a, b) => a.addedAt.localeCompare(b.addedAt));

  const done = items.filter((item) => item.status === "tüketildi");

  pending.forEach((item) => pendingList.append(createCard(item)));
  done.forEach((item) => doneList.append(createCard(item)));

  pendingSection.hidden = pending.length === 0;
  doneSection.hidden = done.length === 0;

  if (items.length === 0) {
    showStatus("Listen boş. Yakında buradan yeni kayıt ekleyebileceksin.");
  }
}

// ---------- Başlangıç ----------
async function init() {
  showStatus("Yükleniyor...");

  try {
    const data = await loadData();
    types = data.types;

    // İlk ziyarette örnek kayıtları kaydet, sonrakinde kullanıcınınkileri kullan
    let items = loadSavedItems();
    if (items === null) {
      items = data.sampleItems;
      saveItems(items);
    }

    hideStatus();
    renderList(items);
  } catch (error) {
    showStatus("Liste yüklenemedi: " + error.message + ". Sayfayı yenilemeyi dene.", true);
  }
}

init();
// Ana sayfa: listenin canlı özetini gösterir (bekleyen, tüketilen, en uzun bekleyen).

const STORAGE_KEY = "yfl-items";

const summaryStatus = document.getElementById("summary-status");
const summaryGrid = document.getElementById("summary-grid");

// ---------- Veri ----------
function readItems() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (error) {
    return null;
  }
}

async function loadSampleItems() {
  const response = await fetch("data.json");
  if (!response.ok) {
    throw new Error("data.json okunamadı (HTTP " + response.status + ")");
  }
  const data = await response.json();
  return data.sampleItems;
}

// ---------- Yardımcı ----------
function daysSince(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const added = new Date(year, month - 1, day);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((today - added) / msPerDay);
}

function createStatCard(label, value, detail) {
  const card = document.createElement("article");
  card.classList.add("card", "stat-card");

  const labelElement = document.createElement("h3");
  labelElement.textContent = label;

  const valueElement = document.createElement("p");
  valueElement.classList.add("stat-value");
  valueElement.textContent = value;

  card.append(labelElement, valueElement);

  if (detail) {
    const detailElement = document.createElement("p");
    detailElement.classList.add("stat-detail");
    detailElement.textContent = detail;
    card.append(detailElement);
  }

  return card;
}

// ---------- Çizim ----------
function renderSummary(items) {
  summaryGrid.replaceChildren();

  if (items.length === 0) {
    summaryStatus.textContent = "Listen şu an boş. Listem sayfasından ilk kaydını ekleyebilirsin.";
    summaryStatus.hidden = false;
    summaryGrid.hidden = true;
    return;
  }

  const pending = items
    .filter((item) => item.status === "bekliyor")
    .sort((a, b) => a.addedAt.localeCompare(b.addedAt));
  const doneCount = items.length - pending.length;

  summaryGrid.append(createStatCard("Bekleyen", String(pending.length), "kayıt seni bekliyor"));
  summaryGrid.append(createStatCard("Tüketilen", String(doneCount), "kayıt tamamlandı"));

  if (pending.length > 0) {
    const oldest = pending[0];
    summaryGrid.append(
      createStatCard("En uzun bekleyen", oldest.title, daysSince(oldest.addedAt) + " gündür listede")
    );
  } else {
    summaryGrid.append(createStatCard("En uzun bekleyen", "-", "Bekleyen kalmadı, tebrikler!"));
  }

  summaryStatus.hidden = true;
  summaryGrid.hidden = false;
}

// ---------- Başlangıç ----------
async function initSummary() {
  try {
    // Kullanıcının listesi varsa onu, yoksa data.json'daki örnekleri göster
    const saved = readItems();
    const items = saved !== null ? saved : await loadSampleItems();
    renderSummary(items);
  } catch (error) {
    summaryStatus.textContent = "Özet yüklenemedi: " + error.message;
    summaryStatus.classList.add("error");
  }
}

initSummary();
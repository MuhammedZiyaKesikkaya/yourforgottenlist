// Listem sayfasının mantığı: veriyi okur, localStorage'a kaydeder, kartları çizer,
// formu yönetir, arama/filtre uygular, kayıt siler, puanlar ve öneri üretir.

const STORAGE_KEY = "yfl-items";
const CUSTOM_TYPES_KEY = "yfl-custom-types";
const LONG_WAIT_DAYS = 90;
const NEW_TYPE_VALUE = "__new__";
const MAX_TAGS = 5;
const LIKE_THRESHOLD = 4; // Bu puan ve üstü "beğendi" sayılır, öneri üretir

const statusMessage = document.getElementById("status-message");
const pendingSection = document.getElementById("pending-section");
const doneSection = document.getElementById("done-section");
const pendingList = document.getElementById("pending-list");
const doneList = document.getElementById("done-list");

const addSection = document.getElementById("add-section");
const form = document.getElementById("add-form");
const titleInput = document.getElementById("title");
const typeSelect = document.getElementById("type");
const newTypeField = document.getElementById("new-type-field");
const newTypeInput = document.getElementById("new-type");
const tagsInput = document.getElementById("tags");
const noteInput = document.getElementById("note");
const formSuccess = document.getElementById("form-success");

const filterSection = document.getElementById("filter-section");
const searchInput = document.getElementById("search");
const filterTypeSelect = document.getElementById("filter-type");

const rateDialog = document.getElementById("rate-dialog");
const rateForm = document.getElementById("rate-form");
const rateItemName = document.getElementById("rate-item-name");
const rateError = document.getElementById("rate-error");
const rateCancel = document.getElementById("rate-cancel");

const recommendationSection = document.getElementById("recommendation-section");
const recommendationIntro = document.getElementById("recommendation-intro");
const recommendationCard = document.getElementById("recommendation-card");
const recommendationReason = document.getElementById("recommendation-reason");
const recommendationClose = document.getElementById("recommendation-close");

let items = [];       // Listedeki tüm kayıtlar
let types = [];       // data.json'daki türler + kullanıcının eklediği türler
let customTypes = []; // Sadece kullanıcının eklediği türler
let successTimer = null;
let rateTargetId = null;    // Puanlanmakta olan kaydın id'si
let recommendedId = null;   // Şu an önerilen kaydın id'si

// ---------- localStorage ----------
function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null; // Bozuk veri varsa yokmuş gibi davran
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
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
function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

function daysSince(dateString) {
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

function nextId() {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

// "film" -> "Film" (Türkçe harf kurallarıyla)
function capitalize(text) {
  return text.charAt(0).toLocaleUpperCase("tr") + text.slice(1);
}

// ---------- Öneri algoritması ----------
// Bir adayın, beğenilen kayda ne kadar uyduğunu puanlar.
function scoreCandidate(candidate, liked) {
  const likedTags = liked.tags || [];
  const commonTags = (candidate.tags || []).filter((tag) => likedTags.includes(tag));
  const sameType = candidate.type === liked.type;
  const waitDays = daysSince(candidate.addedAt);

  const tagScore = commonTags.length * 3;           // Ortak etiket başına 3 puan
  const typeScore = sameType ? 2 : 0;               // Aynı tür: 2 puan
  const waitScore = Math.min(Math.floor(waitDays / 30), 6); // Her 30 gün 1 puan, en fazla 6

  return {
    item: candidate,
    score: tagScore + typeScore + waitScore,
    commonTags,
    sameType,
    waitDays
  };
}

// Bekleyenler arasından en yüksek puanlıyı seçer. Puan eşitse daha eski olan kazanır.
function recommendNext(liked) {
  const candidates = items.filter((item) => item.status === "bekliyor");
  if (candidates.length === 0) return null;

  const scored = candidates
    .map((candidate) => scoreCandidate(candidate, liked))
    .sort((a, b) => b.score - a.score || a.item.addedAt.localeCompare(b.item.addedAt));

  return scored[0];
}

// Önerinin nedenini okunur bir cümleye çevirir.
function describeReason(pick) {
  const parts = [];
  if (pick.commonTags.length > 0) {
    parts.push("ortak etiket: " + pick.commonTags.join(", "));
  }
  if (pick.sameType) {
    parts.push("aynı tür");
  }
  parts.push(describeWait(pick.waitDays).toLocaleLowerCase("tr"));
  return "Neden bu? " + capitalize(parts.join(" · "));
}

// ---------- Öneri paneli ----------
function showRecommendation(introText, pick) {
  recommendationIntro.textContent = introText;
  recommendationCard.replaceChildren();
  recommendationReason.textContent = "";

  if (pick) {
    recommendationCard.append(createCard(pick.item));
    recommendationReason.textContent = describeReason(pick);
    recommendedId = pick.item.id;
  } else {
    recommendedId = null;
  }

  recommendationSection.hidden = false;
  recommendationSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function hideRecommendation() {
  recommendationSection.hidden = true;
  recommendedId = null;
}

// ---------- Silme ----------
function deleteItem(id) {
  const item = items.find((entry) => entry.id === id);
  if (!item) return;

  const confirmed = window.confirm("“" + item.title + "” listeden silinsin mi?");
  if (!confirmed) return;

  items = items.filter((entry) => entry.id !== id);
  writeStorage(STORAGE_KEY, items);
  renderList();
}

// ---------- Puanlama ----------
function openRateDialog(id) {
  const item = items.find((entry) => entry.id === id);
  if (!item) return;

  rateTargetId = id;
  rateItemName.textContent = item.title;
  rateError.textContent = "";
  rateForm.reset();
  rateDialog.showModal();
}

function handleRateSubmit(event) {
  event.preventDefault();

  const selected = rateForm.querySelector('input[name="rating"]:checked');
  if (!selected) {
    rateError.textContent = "Lütfen 1 ile 5 arasında bir puan seç.";
    return;
  }

  const item = items.find((entry) => entry.id === rateTargetId);
  if (!item) {
    rateDialog.close();
    return;
  }

  const rating = Number(selected.value);
  item.status = "tüketildi";
  item.rating = rating;
  item.finishedAt = todayString();
  writeStorage(STORAGE_KEY, items);

  rateDialog.close();
  rateTargetId = null;
  renderList();

  // Önerme kararı
  const stars = "★".repeat(rating);
  if (rating >= LIKE_THRESHOLD) {
    const pick = recommendNext(item);
    if (pick) {
      showRecommendation("“" + item.title + "” için " + stars + " verdin. Sıradaki önerim:", pick);
    } else {
      showRecommendation("“" + item.title + "” için " + stars + " verdin. Bekleyen başka bir şey kalmadı, listeni bitirdin!", null);
    }
  } else {
    showRecommendation(
      "“" + item.title + "” için " + stars + " verdin. Beğenmediğin bir şeye benzer öneri vermiyorum.",
      null
    );
  }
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

  const actions = document.createElement("div");
  actions.classList.add("card-actions");

  if (item.status === "bekliyor") {
    const consumeButton = document.createElement("button");
    consumeButton.type = "button";
    consumeButton.classList.add("consume-button");
    consumeButton.textContent = "Tükettim";
    consumeButton.setAttribute("aria-label", "“" + item.title + "” tüketildi olarak işaretle");
    consumeButton.addEventListener("click", () => openRateDialog(item.id));
    actions.append(consumeButton);
  }

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.classList.add("delete-button");
  deleteButton.textContent = "Sil";
  deleteButton.setAttribute("aria-label", "“" + item.title + "” kaydını sil");
  deleteButton.addEventListener("click", () => deleteItem(item.id));
  actions.append(deleteButton);

  card.append(actions);

  return card;
}

// ---------- Arama ve filtre ----------
function matchesFilters(item, query, typeFilter) {
  if (typeFilter !== "" && item.type !== typeFilter) return false;
  if (query === "") return true;

  // Başlık, etiketler ve notun hepsinde ara
  const searchable = [item.title, item.note, ...(item.tags || [])]
    .join(" ")
    .toLocaleLowerCase("tr");
  return searchable.includes(query);
}

// ---------- Listeyi çizme ----------
function renderList() {
  pendingList.replaceChildren();
  doneList.replaceChildren();

  const query = searchInput.value.trim().toLocaleLowerCase("tr");
  const typeFilter = filterTypeSelect.value;

  const visible = items.filter((item) => matchesFilters(item, query, typeFilter));

  const pending = visible
    .filter((item) => item.status === "bekliyor")
    .sort((a, b) => a.addedAt.localeCompare(b.addedAt));

  const done = visible.filter((item) => item.status === "tüketildi");

  pending.forEach((item) => pendingList.append(createCard(item)));
  done.forEach((item) => doneList.append(createCard(item)));

  pendingSection.hidden = pending.length === 0;
  doneSection.hidden = done.length === 0;

  if (items.length === 0) {
    showStatus("Listen boş. Yukarıdaki formdan ilk kaydını ekleyebilirsin.");
  } else if (visible.length === 0) {
    showStatus("Aramana uyan kayıt bulunamadı.");
  } else {
    hideStatus();
  }

  // Önerilen kayıt silindiyse ya da tüketildiyse öneri paneli kapansın
  if (recommendedId !== null) {
    const stillPending = items.some(
      (item) => item.id === recommendedId && item.status === "bekliyor"
    );
    if (!stillPending) hideRecommendation();
  }
}

// ---------- Tür seçim kutuları ----------
function renderTypeOptions() {
  typeSelect.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Tür seç...";
  typeSelect.append(placeholder);

  types.forEach((typeName) => {
    const option = document.createElement("option");
    option.value = typeName;
    option.textContent = typeName;
    typeSelect.append(option);
  });

  const newOption = document.createElement("option");
  newOption.value = NEW_TYPE_VALUE;
  newOption.textContent = "+ Yeni tür ekle...";
  typeSelect.append(newOption);
}

function renderFilterOptions() {
  const previous = filterTypeSelect.value; // Yeniden çizince seçimi koru
  filterTypeSelect.replaceChildren();

  const all = document.createElement("option");
  all.value = "";
  all.textContent = "Tüm türler";
  filterTypeSelect.append(all);

  types.forEach((typeName) => {
    const option = document.createElement("option");
    option.value = typeName;
    option.textContent = typeName;
    filterTypeSelect.append(option);
  });

  filterTypeSelect.value = previous;
}

// ---------- Form: hata mesajları ----------
function setError(input, message) {
  const errorElement = document.getElementById(input.id + "-error");
  errorElement.textContent = message;
  input.classList.add("invalid");
  input.setAttribute("aria-invalid", "true");
}

function clearError(input) {
  const errorElement = document.getElementById(input.id + "-error");
  errorElement.textContent = "";
  input.classList.remove("invalid");
  input.removeAttribute("aria-invalid");
}

function clearAllErrors() {
  [titleInput, typeSelect, newTypeInput, tagsInput, noteInput].forEach(clearError);
}

// ---------- Form: doğrulama ----------
// Hata yoksa kayıt verisini, varsa null döndürür.
function validateForm() {
  clearAllErrors();
  let firstInvalid = null;

  function fail(input, message) {
    setError(input, message);
    if (!firstInvalid) firstInvalid = input;
  }

  const title = titleInput.value.trim();
  if (title.length === 0) {
    fail(titleInput, "Başlık boş bırakılamaz.");
  } else if (title.length < 2) {
    fail(titleInput, "Başlık en az 2 karakter olmalı.");
  } else if (title.length > 100) {
    fail(titleInput, "Başlık en fazla 100 karakter olabilir.");
  }

  let typeName = typeSelect.value;
  let isNewType = false;

  if (typeName === "") {
    fail(typeSelect, "Lütfen bir tür seç.");
  } else if (typeName === NEW_TYPE_VALUE) {
    isNewType = true;
    const typed = newTypeInput.value.trim();
    if (typed.length < 2) {
      fail(newTypeInput, "Tür adı en az 2 karakter olmalı.");
    } else if (typed.length > 20) {
      fail(newTypeInput, "Tür adı en fazla 20 karakter olabilir.");
    } else {
      typeName = capitalize(typed);
      const exists = types.some(
        (t) => t.toLocaleLowerCase("tr") === typeName.toLocaleLowerCase("tr")
      );
      if (exists) {
        fail(newTypeInput, "Bu tür zaten var, listeden seçebilirsin.");
      }
    }
  }

  // Etiketler: virgülle ayır, boşları ve tekrarları at
  const tags = [];
  tagsInput.value.split(",").forEach((raw) => {
    const tag = raw.trim().toLocaleLowerCase("tr");
    if (tag !== "" && !tags.includes(tag)) tags.push(tag);
  });
  if (tags.length > MAX_TAGS) {
    fail(tagsInput, "En fazla " + MAX_TAGS + " etiket ekleyebilirsin.");
  } else if (tags.some((tag) => tag.length > 25)) {
    fail(tagsInput, "Her etiket en fazla 25 karakter olabilir.");
  }

  const note = noteInput.value.trim();
  if (note.length > 200) {
    fail(noteInput, "Not en fazla 200 karakter olabilir.");
  }

  if (firstInvalid) {
    firstInvalid.focus(); // İlk hatalı alana git
    return null;
  }

  return { title, typeName, isNewType, tags, note };
}

// ---------- Form: gönderim ----------
function showSuccess(message) {
  formSuccess.textContent = message;
  formSuccess.hidden = false;
  clearTimeout(successTimer);
  successTimer = setTimeout(() => {
    formSuccess.hidden = true;
  }, 4000);
}

function handleSubmit(event) {
  event.preventDefault();

  const result = validateForm();
  if (result === null) return;

  if (result.isNewType) {
    customTypes.push(result.typeName);
    types.push(result.typeName);
    writeStorage(CUSTOM_TYPES_KEY, customTypes);
    renderTypeOptions();
    renderFilterOptions();
  }

  const newItem = {
    id: nextId(),
    title: result.title,
    type: result.typeName,
    tags: result.tags,
    note: result.note,
    addedAt: todayString(),
    status: "bekliyor",
    rating: null,
    finishedAt: null
  };

  items.push(newItem);
  writeStorage(STORAGE_KEY, items);
  renderList();

  form.reset();
  newTypeField.hidden = true;
  showSuccess("“" + newItem.title + "” listene eklendi.");
  titleInput.focus();
}

function handleTypeChange() {
  const wantsNew = typeSelect.value === NEW_TYPE_VALUE;
  newTypeField.hidden = !wantsNew;
  if (wantsNew) {
    newTypeInput.focus();
  } else {
    newTypeInput.value = "";
    clearError(newTypeInput);
  }
}

// ---------- Olaylar ----------
form.addEventListener("submit", handleSubmit);
typeSelect.addEventListener("change", handleTypeChange);

// Kullanıcı yazmaya başlayınca o alanın hatası silinsin
[titleInput, newTypeInput, tagsInput, noteInput].forEach((input) => {
  input.addEventListener("input", () => clearError(input));
});
typeSelect.addEventListener("change", () => clearError(typeSelect));

// Arama kutusuna her yazışta liste anında süzülür
searchInput.addEventListener("input", renderList);
filterTypeSelect.addEventListener("change", renderList);

// Puan penceresi
rateForm.addEventListener("submit", handleRateSubmit);
rateCancel.addEventListener("click", () => rateDialog.close());
rateForm.addEventListener("change", () => {
  rateError.textContent = ""; // Puan seçilince uyarı silinsin
});

// Öneri paneli
recommendationClose.addEventListener("click", hideRecommendation);

// ---------- Başlangıç ----------
async function init() {
  showStatus("Yükleniyor...");

  try {
    const data = await loadData();

    customTypes = readStorage(CUSTOM_TYPES_KEY) || [];
    types = [...data.types, ...customTypes];

    const saved = readStorage(STORAGE_KEY);
    if (saved === null) {
      items = data.sampleItems;
      writeStorage(STORAGE_KEY, items);
    } else {
      items = saved;
    }

    renderTypeOptions();
    renderFilterOptions();
    addSection.hidden = false;
    filterSection.hidden = false;
    renderList();
  } catch (error) {
    showStatus("Liste yüklenemedi: " + error.message + ". Sayfayı yenilemeyi dene.", true);
  }
}

init();
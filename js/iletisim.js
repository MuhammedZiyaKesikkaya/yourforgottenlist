// İletişim sayfasının mantığı: doğrulama, taslak kaydı ve geri bildirim.

const DRAFT_KEY = "yfl-contact-draft";
const MESSAGES_KEY = "yfl-contact-messages";

const contactForm = document.getElementById("contact-form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const subjectSelect = document.getElementById("subject");
const messageInput = document.getElementById("message");
const charCount = document.getElementById("message-count");
const contactSuccess = document.getElementById("contact-success");

const fields = [nameInput, emailInput, subjectSelect, messageInput];
let successTimer = null;

// ---------- localStorage ----------
function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---------- Hata mesajları ----------
function setError(input, message) {
  document.getElementById(input.id + "-error").textContent = message;
  input.classList.add("invalid");
  input.setAttribute("aria-invalid", "true");
}

function clearError(input) {
  document.getElementById(input.id + "-error").textContent = "";
  input.classList.remove("invalid");
  input.removeAttribute("aria-invalid");
}

// ---------- Doğrulama ----------
function isValidEmail(text) {
  // Basit kontrol: boşluksuz@boşluksuz.boşluksuz
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
}

// Hata yoksa gönderilecek veriyi, varsa null döndürür.
function validateContactForm() {
  fields.forEach(clearError);
  let firstInvalid = null;

  function fail(input, message) {
    setError(input, message);
    if (!firstInvalid) firstInvalid = input;
  }

  const name = nameInput.value.trim();
  if (name.length === 0) {
    fail(nameInput, "Adını yazmalısın.");
  } else if (name.length < 2) {
    fail(nameInput, "Ad en az 2 karakter olmalı.");
  }

  const email = emailInput.value.trim();
  if (email.length === 0) {
    fail(emailInput, "E-posta adresini yazmalısın.");
  } else if (!isValidEmail(email)) {
    fail(emailInput, "Geçerli bir e-posta adresi gir (örn. ad@ornek.com).");
  }

  const subject = subjectSelect.value;
  if (subject === "") {
    fail(subjectSelect, "Lütfen bir konu seç.");
  }

  const message = messageInput.value.trim();
  if (message.length === 0) {
    fail(messageInput, "Mesaj boş bırakılamaz.");
  } else if (message.length < 10) {
    fail(messageInput, "Mesaj en az 10 karakter olmalı.");
  } else if (message.length > 500) {
    fail(messageInput, "Mesaj en fazla 500 karakter olabilir.");
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return null;
  }

  return { name, email, subject, message };
}

// ---------- Karakter sayacı ve taslak ----------
function updateCharCount() {
  charCount.textContent = messageInput.value.length + " / 500";
}

function saveDraft() {
  writeStorage(DRAFT_KEY, {
    name: nameInput.value,
    email: emailInput.value,
    subject: subjectSelect.value,
    message: messageInput.value
  });
}

function restoreDraft() {
  const draft = readStorage(DRAFT_KEY);
  if (!draft) return;
  nameInput.value = draft.name || "";
  emailInput.value = draft.email || "";
  subjectSelect.value = draft.subject || "";
  messageInput.value = draft.message || "";
  updateCharCount();
}

// ---------- Gönderim ----------
function showSuccess(message) {
  contactSuccess.textContent = message;
  contactSuccess.hidden = false;
  clearTimeout(successTimer);
  successTimer = setTimeout(() => {
    contactSuccess.hidden = true;
  }, 6000);
}

function handleContactSubmit(event) {
  event.preventDefault();

  const data = validateContactForm();
  if (data === null) return;

  // Sunucu olmadığı için mesaj bu tarayıcıda saklanır
  const saved = readStorage(MESSAGES_KEY) || [];
  saved.push({ ...data, sentAt: new Date().toISOString() });
  writeStorage(MESSAGES_KEY, saved);

  localStorage.removeItem(DRAFT_KEY);
  contactForm.reset();
  updateCharCount();

  // textContent: kullanıcının yazdığı ad güvenli şekilde ekrana yazılır
  showSuccess("Teşekkürler " + data.name + ", mesajın kaydedildi.");
}

// ---------- Olaylar ----------
contactForm.addEventListener("submit", handleContactSubmit);

fields.forEach((field) => {
  // Yazmaya başlayınca o alanın hatası silinsin, taslak güncellensin
  field.addEventListener("input", () => {
    clearError(field);
    saveDraft();
  });
});
subjectSelect.addEventListener("change", () => {
  clearError(subjectSelect);
  saveDraft();
});

messageInput.addEventListener("input", updateCharCount);

restoreDraft();
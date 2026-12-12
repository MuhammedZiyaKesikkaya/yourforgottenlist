// Menü ve tema işlemleri tüm sayfalarda ortak olduğu için bu dosya her sayfaya eklenir.

const menuButton = document.querySelector(".nav-toggle");
const menu = document.getElementById("nav-menu");
const themeButton = document.querySelector(".theme-toggle");

// --- Mobil menü ---
function toggleMenu() {
  const isOpen = menu.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
}

menuButton.addEventListener("click", toggleMenu);

// Menüdeki bir linke tıklanınca menü kapansın
menu.addEventListener("click", (event) => {
  if (event.target.tagName === "A") {
    menu.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }
});

// --- Karanlık mod (tercih localStorage'da saklanır) ---
function applyTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  themeButton.textContent = theme === "dark" ? "☀️" : "🌙";
}

function loadSavedTheme() {
  const saved = localStorage.getItem("theme") || "light";
  applyTheme(saved);
}

themeButton.addEventListener("click", () => {
  const isDark = document.documentElement.classList.contains("dark");
  const newTheme = isDark ? "light" : "dark";
  applyTheme(newTheme);
  localStorage.setItem("theme", newTheme);
});

loadSavedTheme();
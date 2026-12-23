// Menü işlemleri tüm sayfalarda ortak olduğu için bu dosya her sayfaya eklenir.

const menuButton = document.querySelector(".nav-toggle");
const menu = document.getElementById("nav-menu");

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
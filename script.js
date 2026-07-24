const sidebar = document.getElementById("mySidebar");
const SIDEBAR_WIDTH = "250px";

function openMenu() {
  if (!sidebar) return;
  sidebar.style.width = SIDEBAR_WIDTH;
}

function closeMenu() {
  if (!sidebar) return;
  sidebar.style.width = "0";
}

/* Close sidebar on ESC key */
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    closeMenu();
  }
});

/* Close sidebar when clicking outside */
document.addEventListener("click", function (e) {
  if (
    sidebar &&
    sidebar.style.width !== "0" &&
    !sidebar.contains(e.target) &&
    !e.target.classList.contains("menu-icon")
  ) {
    closeMenu();
  }
});

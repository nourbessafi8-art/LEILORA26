
document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
});

function initializeApp() {
  loadSavedTheme();
  updateCurrentDate();
  initializeNavigation();
}

function updateCurrentDate() {
  const dateElements = document.querySelectorAll("[data-current-date]");

  dateElements.forEach(element => {
    element.textContent = new Intl.DateTimeFormat("en", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(new Date());
  });
}

function loadSavedTheme() {
  const savedTheme = localStorage.getItem("project-theme") || "light";
  document.documentElement.dataset.theme = savedTheme;
}

function saveTheme(theme) {
  localStorage.setItem("project-theme", theme);
  document.documentElement.dataset.theme = theme;
}

window.ProjectApp = {
  initializeApp,
  updateCurrentDate,
  saveTheme
};

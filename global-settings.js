/* LEILORA - Global Settings Bridge
   Add this script to every page so shared preferences apply everywhere.
*/
(function () {
  "use strict";
  const KEY = "leilora_global_settings_v1";
  const defaults = {
    theme: "autumn",
    accent: "#850611",
    background: "#F5F5EB",
    textColor: "#35251F",
    font: "system",
    fontSize: "medium",
    language: "en",
    contrast: false,
    reduceMotion: false,
    currency: "DZD",
    trackerPeriod: "month",
    dashboardWelcome: true,
    dashboardCalendar: true,
    writingFont: "Georgia",
    writingSize: "16",
    writingLineHeight: "1.7",
    profileName: "",
    profileBio: "",
    reminders: false
  };

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      return { ...defaults, ...saved };
    } catch (_) {
      return { ...defaults };
    }
  }

  function apply() {
    const s = read();
    const root = document.documentElement;
    const fontMap = {
      system: 'Arial, sans-serif',
      serif: 'Georgia, "Times New Roman", serif',
      rounded: '"Trebuchet MS", Arial, sans-serif',
      mono: '"Courier New", monospace'
    };
    const sizeMap = { small: "14px", medium: "16px", large: "18px", xlarge: "20px" };

    root.style.setProperty("--app-accent", s.accent);
    root.style.setProperty("--app-background", s.background);
    root.style.setProperty("--app-text", s.textColor);
    root.style.setProperty("--app-font", fontMap[s.font] || fontMap.system);
    root.style.setProperty("--app-font-size", sizeMap[s.fontSize] || sizeMap.medium);
    root.style.setProperty("--app-writing-font", s.writingFont || "Georgia");
    root.style.setProperty("--app-writing-size", (Number(s.writingSize) || 16) + "px");
    root.style.setProperty("--app-writing-line-height", String(s.writingLineHeight || "1.7"));

    root.dataset.appTheme = s.theme;
    root.dataset.appLanguage = s.language;
    root.lang = s.language;
    root.dir = s.language === "ar" ? "rtl" : "ltr";
    root.classList.toggle("app-high-contrast", !!s.contrast);
    root.classList.toggle("app-reduce-motion", !!s.reduceMotion);

    // Global baseline. Existing page-specific layouts and styles remain in place.
    if (!document.getElementById("leilora-global-settings-style")) {
      const style = document.createElement("style");
      style.id = "leilora-global-settings-style";
      style.textContent = `
        body { font-family: var(--app-font, Arial, sans-serif); font-size: var(--app-font-size, 16px); }
        .app-high-contrast body { color: #000 !important; background: #fff !important; }
        .app-reduce-motion *, .app-reduce-motion *::before, .app-reduce-motion *::after {
          animation-duration: .01ms !important; animation-iteration-count: 1 !important;
          transition-duration: .01ms !important; scroll-behavior: auto !important;
        }
        [data-writing-area], .writing-editor, .editor-content, textarea.writing {
          font-family: var(--app-writing-font, Georgia, serif);
          font-size: var(--app-writing-size, 16px);
          line-height: var(--app-writing-line-height, 1.7);
        }
        body { color: var(--app-text, inherit); }
        a, .primary-button, button.primary, .btn-primary { --local-accent: var(--app-accent); }
      `;
      document.head.appendChild(style);
    }

    // Translate only elements explicitly marked with data-i18n.
    const dictionary = {
      en: {},
      ar: {
        "home":"الرئيسية", "settings":"الإعدادات", "trackers":"المتتبّعات",
        "tasks":"قائمة المهام", "coloring":"التلوين", "puzzles":"الألعاب",
        "my-eyes-only":"مساحتي الخاصة", "save":"حفظ", "cancel":"إلغاء",
        "search":"بحث", "welcome":"مرحبًا بك"
      },
      fr: {
        "home":"Accueil", "settings":"Paramètres", "trackers":"Suivi",
        "tasks":"Liste des tâches", "coloring":"Coloriage", "puzzles":"Jeux",
        "my-eyes-only":"Mon espace privé", "save":"Enregistrer", "cancel":"Annuler",
        "search":"Rechercher", "welcome":"Bienvenue"
      }
    };
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      const translated = (dictionary[s.language] || {})[key];
      if (translated) el.textContent = translated;
    });
  }

  window.LEILORASettings = {
    key: KEY,
    get: read,
    set(values) {
      const next = { ...read(), ...values };
      localStorage.setItem(KEY, JSON.stringify(next));
      apply();
      window.dispatchEvent(new CustomEvent("leilora-settings-changed", { detail: next }));
      return next;
    },
    reset() {
      localStorage.setItem(KEY, JSON.stringify(defaults));
      apply();
      window.dispatchEvent(new CustomEvent("leilora-settings-changed", { detail: defaults }));
    },
    apply
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply, { once: true });
  } else {
    apply();
  }
})();

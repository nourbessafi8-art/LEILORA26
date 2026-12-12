
const Database = {
  get(key, fallback = null) {
    try {
      const value = localStorage.getItem("project-" + key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.error("Database read error:", error);
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(
        "project-" + key,
        JSON.stringify(value)
      );
      return true;
    } catch (error) {
      console.error("Database save error:", error);
      return false;
    }
  },

  remove(key) {
    localStorage.removeItem("project-" + key);
  },

  clear(key) {
    this.remove(key);
  }
};

window.Database = Database;

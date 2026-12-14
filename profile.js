(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const form = $("profileForm");
  const message = (text, type = "error") => {
    const node = $("formMessage");
    node.textContent = text;
    node.className = `message show ${type}`;
  };
  const safeHttpUrl = (value) => {
    if (!value) return "";
    try {
      const url = new URL(value);
      return /^https?:$/.test(url.protocol) ? url.href : "";
    } catch { return ""; }
  };
  const updateAvatar = (name, imageUrl) => {
    const host = $("profileAvatar");
    const url = safeHttpUrl(imageUrl);
    host.replaceChildren();
    if (url) {
      const img = document.createElement("img");
      img.src = url;
      img.alt = "Profile picture";
      img.onerror = () => { host.textContent = (name || "L").trim().charAt(0).toUpperCase() || "L"; };
      host.appendChild(img);
    } else {
      host.textContent = (name || "L").trim().charAt(0).toUpperCase() || "L";
    }
  };
  const setSummary = (name, email, imageUrl) => {
    $("summaryName").textContent = name || "Your profile";
    $("summaryEmail").textContent = email || "";
    updateAvatar(name, imageUrl);
  };

  async function init() {
    if (!window.Auth || !Auth.isConfigured()) {
      message("Supabase is not connected. Check the Project URL and Publishable Key in auth.js.");
      form.querySelectorAll("input, textarea, button").forEach(el => el.disabled = true);
      return;
    }
    let user;
    try { user = await Auth.getUser(); }
    catch (error) { console.error(error); message("Could not load your account. Please sign in again."); return; }
    if (!user) {
      window.location.replace("login.html");
      return;
    }

    const meta = user.user_metadata || {};
    const displayName = meta.display_name || meta.full_name || "";
    $("displayName").value = displayName;
    $("username").value = meta.username || "";
    $("dateOfBirth").value = meta.date_of_birth || "";
    $("dateOfBirth").max = new Date().toISOString().slice(0, 10);
    $("bio").value = meta.bio || "";
    $("avatarUrl").value = meta.avatar_url || "";
    $("summaryEmail").textContent = user.email || "";
    $("bioCount").textContent = String(($("bio").value || "").length);
    setSummary(displayName || user.email, user.email, meta.avatar_url);

    $("bio").addEventListener("input", () => {
      $("bioCount").textContent = String($("bio").value.length);
    });
    $("displayName").addEventListener("input", () => {
      setSummary($("displayName").value || user.email, user.email, $("avatarUrl").value);
    });
    $("avatarUrl").addEventListener("input", () => {
      setSummary($("displayName").value || user.email, user.email, $("avatarUrl").value);
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = $("saveProfileButton");
      button.disabled = true;
      button.textContent = "Saving…";
      try {
        const updated = await Auth.updateProfile({
          display_name: $("displayName").value,
          username: $("username").value,
          date_of_birth: $("dateOfBirth").value,
          bio: $("bio").value,
          avatar_url: $("avatarUrl").value
        });
        const updatedMeta = updated?.user_metadata || {};
        setSummary(updatedMeta.display_name || "Your profile", updated?.email || user.email, updatedMeta.avatar_url);
        message("Your profile has been saved successfully! ✧", "success");
      } catch (error) {
        console.error("Profile update failed:", error);
        message(error.message || "Could not save your profile. Please try again.");
      } finally {
        button.disabled = false;
        button.textContent = "Save profile ✧";
      }
    });

    $("logoutButton").addEventListener("click", async () => {
      const button = $("logoutButton");
      button.disabled = true;
      try { await Auth.logout(); }
      catch (error) { button.disabled = false; message(error.message || "Could not log out."); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* LEILORA AUTHENTICATION — Supabase Auth v2
   Add your Supabase Project URL and Publishable key below.
   Never put a service_role or secret key in browser code. */
(() => {
  "use strict";

  const SUPABASE_URL = "https://oboizkeclstfdkwqqgrr.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Hih3o9jJ1iyv-uYiOlypFA_cecjMzKo";
  const configured = SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("PASTE_YOUR_") &&
    SUPABASE_PUBLISHABLE_KEY && !SUPABASE_PUBLISHABLE_KEY.includes("PASTE_YOUR_");

  const showMessage = (message, type = "error") => {
    const node = document.getElementById("formMessage");
    if (!node) return;
    node.textContent = message;
    node.className = `message show ${type}`;
  };

  const friendlyError = (error) => {
    const message = String(error?.message || "Something went wrong.");
    if (/invalid login credentials/i.test(message)) return "The email or password is incorrect.";
    if (/email not confirmed/i.test(message)) return "Please confirm your email using the link we sent you.";
    if (/user already registered/i.test(message)) return "An account may already exist with this email. Try logging in.";
    if (/password should be at least/i.test(message)) return "Please choose a password with at least 8 characters.";
    if (/fetch failed|failed to fetch|network/i.test(message)) return "Connection problem. Check your internet connection and try again.";
    return message;
  };

  let client = null;
  if (configured && window.supabase?.createClient) {
    client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
    });
  }

  const Auth = {
    isConfigured: () => Boolean(client),
    getClient: () => client,
    async getUser() {
      if (!client) return null;
      const { data, error } = await client.auth.getUser();
      if (error) throw error;
      return data.user || null;
    },
    async updateProfile(profile) {
      if (!client) throw new Error("Supabase is not connected yet. Add your Project URL and Publishable key in auth.js first.");
      const clean = {
        display_name: String(profile.display_name || "").trim().slice(0, 60),
        username: String(profile.username || "").trim().replace(/^@/, "").slice(0, 30),
        date_of_birth: String(profile.date_of_birth || "").trim(),
        bio: String(profile.bio || "").trim().slice(0, 160),
        avatar_url: String(profile.avatar_url || "").trim().slice(0, 500)
      };
      if (clean.display_name.length < 2) throw new Error("Please enter a name with at least 2 characters.");
      if (clean.username && !/^[a-zA-Z0-9_.-]{3,30}$/.test(clean.username)) {
        throw new Error("Username must be 3–30 characters and use only letters, numbers, dots, dashes or underscores.");
      }
      if (clean.date_of_birth) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(clean.date_of_birth)) {
          throw new Error("Please enter a valid date of birth.");
        }
        const birthDate = new Date(`${clean.date_of_birth}T00:00:00`);
        if (Number.isNaN(birthDate.getTime()) || birthDate.toISOString().slice(0, 10) !== clean.date_of_birth) {
          throw new Error("Please enter a valid date of birth.");
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (birthDate > today) throw new Error("Date of birth cannot be in the future.");
      }
      if (clean.avatar_url) {
        let parsed;
        try { parsed = new URL(clean.avatar_url); } catch { throw new Error("Please enter a valid image URL."); }
        if (!/^https?:$/.test(parsed.protocol)) throw new Error("Image URL must begin with https:// or http://.");
      }
      const { data, error } = await client.auth.updateUser({ data: clean });
      if (error) throw error;
      return data.user;
    },
    async signup(name, email, password) {
      if (!client) throw new Error("Supabase is not connected yet. Add your Project URL and Publishable key in auth.js first.");
      const cleanName = String(name || "").trim();
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (cleanName.length < 2) throw new Error("Please enter a name with at least 2 characters.");
      if (!cleanEmail) throw new Error("Please enter your email address.");
      if (String(password || "").length < 8) throw new Error("Please choose a password with at least 8 characters.");

      const { data, error } = await client.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { display_name: cleanName },
          emailRedirectTo: `${window.location.origin}/index.html`
        }
      });
      if (error) throw error;
      return data;
    },
    async login(email, password) {
      if (!client) throw new Error("Supabase is not connected yet. Add your Project URL and Publishable key in auth.js first.");
      const { data, error } = await client.auth.signInWithPassword({
        email: String(email || "").trim().toLowerCase(),
        password
      });
      if (error) throw error;
      return data;
    },
    async logout() {
      if (!client) return;
      const { error } = await client.auth.signOut();
      if (error) throw error;
      window.location.href = "login.html";
    }
  };

  window.Auth = Auth;

  async function handleSignup() {
    const form = document.getElementById("signupForm");
    if (!form) return;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = document.getElementById("signupButton");
      const name = document.getElementById("displayName").value;
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;
      const confirm = document.getElementById("confirmPassword").value;
      if (password !== confirm) return showMessage("The passwords do not match.");
      button.disabled = true;
      button.textContent = "Creating your account…";
      try {
        const data = await Auth.signup(name, email, password);
        if (data.session) {
          showMessage("Your account is ready! Opening LEILORA…", "success");
          window.setTimeout(() => { window.location.href = "index.html"; }, 900);
        } else {
          showMessage("Almost there! Check your email and confirm your account, then log in to LEILORA.", "success");
          form.reset();
        }
      } catch (error) {
        showMessage(friendlyError(error));
      } finally {
        button.disabled = false;
        button.textContent = "Create my account ✧";
      }
    });
  }

  async function handleLogin() {
    const form = document.getElementById("loginForm");
    if (!form) return;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = document.getElementById("loginButton");
      button.disabled = true;
      button.textContent = "Logging in…";
      try {
        await Auth.login(
          document.getElementById("email").value,
          document.getElementById("password").value
        );
        showMessage("Welcome back! Opening your universe…", "success");
        window.setTimeout(() => { window.location.href = "index.html"; }, 650);
      } catch (error) {
        showMessage(friendlyError(error));
      } finally {
        button.disabled = false;
        button.textContent = "Log in ✧";
      }
    });
  }

  async function renderHomeAccount() {
    const host = document.getElementById("homeAccount");
    if (!host) return;
    if (!client) {
      host.innerHTML = '<a class="pill" href="login.html">Log in</a><a class="pill" href="signup.html">Create account</a>';
      return;
    }
    try {
      const user = await Auth.getUser();
      if (!user) {
        host.innerHTML = '<a class="pill" href="login.html">Log in</a><a class="pill" href="signup.html">Create account</a>';
        return;
      }
      const name = user.user_metadata?.display_name || user.email || "Your account";
      const safeName = name.replace(/[&<>"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
      host.innerHTML = `<a class="pill" href="profile.html">My Profile</a><span class="pill" aria-label="Signed in">Hi, ${safeName}</span><button class="pill" id="homeLogout" type="button">Log out</button>`;
      document.getElementById("homeLogout")?.addEventListener("click", async () => {
        try { await Auth.logout(); } catch (error) { console.error(error); alert(friendlyError(error)); }
      });
    } catch (error) {
      console.error("Could not read account session:", error);
      host.innerHTML = '<a class="pill" href="login.html">Log in</a><a class="pill" href="signup.html">Create account</a>';
    }
  }

  function init() {
    handleSignup();
    handleLogin();
    renderHomeAccount();
    if (!client && (document.getElementById("signupForm") || document.getElementById("loginForm"))) {
      showMessage("Account connection is not configured yet. The form is ready, but first connect your Supabase project in auth.js.");
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

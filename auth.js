
/* AUTHENTICATION */

const Auth = {
  getUser() {
    return Database.get("current-user");
  },

  isLoggedIn() {
    return Boolean(this.getUser());
  },

  async signup(name, email, password) {
    if (!name || !email || !password) {
      throw new Error("Please complete all fields.");
    }

    const users = Database.get("users", []);

    if (users.some(user => user.email === email)) {
      throw new Error("This email is already registered.");
    }

    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      createdAt: new Date().toISOString()
    };

    users.push(user);
    Database.set("users", users);
    Database.set("current-user", user);

    return user;
  },

  async login(email) {
    const users = Database.get("users", []);
    const user = users.find(item => item.email === email);

    if (!user) {
      throw new Error("Account not found.");
    }

    Database.set("current-user", user);
    return user;
  },

  logout() {
    Database.remove("current-user");
    window.location.href = "login.html";
  }
};

window.Auth = Auth;

/* Authentication helpers */

const Auth = (() => {
  function isLoggedIn() {
    return !!Store.currentUser();
  }

  function login(username, password) {
    const user = Store.findUserByUsername(username.trim());
    if (!user || user.password !== password) {
      throw new Error('Invalid username or password');
    }
    Store.setSession(user.id);
    return user;
  }

  function register({ name, username, password }) {
    if (!name.trim() || !username.trim() || !password) {
      throw new Error('All fields are required');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }
    if (!/^[a-zA-Z0-9._-]{3,24}$/.test(username.trim())) {
      throw new Error('Username must be 3–24 characters (letters, numbers, . _ -)');
    }
    const user = Store.createUser({ name, username, password });
    Store.setSession(user.id);
    return user;
  }

  function logout() {
    Store.setSession(null);
  }

  function requireAuth() {
    if (!isLoggedIn()) {
      location.hash = '#/login';
      return false;
    }
    return true;
  }

  return { isLoggedIn, login, register, logout, requireAuth };
})();

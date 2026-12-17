import { ref } from 'vue';

const token = ref(localStorage.getItem('token'));

export function useAuth() {
  function setToken(newToken) {
    token.value = newToken;
    localStorage.setItem('token', newToken);
  }

  function logout() {
    token.value = null;
    localStorage.removeItem('token');
  }

  function isAuthenticated() {
    return !!token.value;
  }

  function authHeader() {
    return token.value ? { Authorization: `Bearer ${token.value}` } : {};
  }

  function getRole() {
    if (!token.value) return null;

    try {
      const payload = token.value.split('.')[1];
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');

      return JSON.parse(atob(base64)).role ?? null;
    } catch {
      return null;
    }
  }

  function isAdmin() {
    return getRole() === 'ADMIN';
  }

  return {
    token,
    setToken,
    logout,
    isAuthenticated,
    authHeader,
    getRole,
    isAdmin,
  };
}
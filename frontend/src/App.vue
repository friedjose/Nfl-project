<template>
  <header class="navbar">
    <div class="nav-container">
      <router-link to="/" class="logo">
        NFL<span>Boxd</span>
      </router-link>

      <nav class="nav-links">
        <router-link to="/">Equipos</router-link>
      </nav>

      <template v-if="isAuthenticated()">
    <router-link to="/favorites" class="login-link">
    Favoritos
    </router-link>
    <router-link to="/profile" class="login-link">
    Mi perfil
    </router-link>
    </template>
      <div class="auth-actions">
        <template v-if="isAuthenticated()">
          <button class="logout-btn" @click="handleLogout">
            Cerrar sesión
          </button>
        </template>

        <template v-else>
          <router-link to="/login" class="login-link">
            Iniciar sesión
          </router-link>

          <router-link to="/register" class="register-link">
            Registrarse
          </router-link>
        </template>
      </div>
    </div>
  </header>

  <main class="app-main">
    <router-view />
  </main>

  <footer class="footer">
    <div class="footer-container">
      <strong>NFLBoxd</strong>
      <span>© {{ new Date().getFullYear() }} NFLBoxd</span>
    </div>
  </footer>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuth } from './composables/useAuth';
import { watch } from 'vue';
import { useFavorites } from './composables/useFavorites';

const { isAuthenticated, logout, token } = useAuth();
const router = useRouter();
const { loadFavorites } = useFavorites();

watch(token, () => {
  loadFavorites();
}, { immediate: true });

function handleLogout() {
  logout();
  router.push('/login');
}
</script>

<style scoped>
.navbar {
  background: var(--background);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 50;
}

.nav-container {
  max-width: var(--container-width);
  min-height: 72px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.logo {
  color: var(--text);
  font-size: 30px;
  letter-spacing: -1.5px;
  font-weight: 800;
}

.logo span {
  color: var(--accent);
}

.nav-links,
.auth-actions {
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav-links a,
.login-link {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-muted);
}

.nav-links a:hover,
.nav-links .router-link-exact-active,
.login-link:hover {
  color: var(--accent);
}

.register-link {
  background: var(--primary);
  color: white;
  padding: 10px 16px;
  border-radius: var(--radius);
  font-size: 13px;
  font-weight: 600;
}

.register-link:hover {
  background: #174b83;
}

.logout-btn {
  background: var(--surface);
  border-color: var(--border);
}

.app-main {
  flex: 1;
  width: 100%;
}

.footer {
  border-top: 1px solid var(--border);
}

.footer-container {
  max-width: var(--container-width);
  margin: 0 auto;
  padding: 32px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-muted);
  font-size: 14px;
}

.footer-container strong {
  color: var(--text);
  font-size: 20px;
}

@media (max-width: 640px) {
  .nav-container {
    padding: 12px 16px;
    gap: 12px;
  }

  .logo {
    font-size: 24px;
  }

  .nav-links {
    display: none;
  }

  .auth-actions {
    gap: 10px;
  }

  .login-link,
  .register-link {
    font-size: 11px;
  }

  .register-link {
    padding: 8px;
  }
}
</style>
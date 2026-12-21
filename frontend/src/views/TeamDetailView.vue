<template>
  <div class="team-detail">
    <router-link to="/" class="back-link">
      ← Todos los equipos
    </router-link>

    <p v-if="loading" class="status">
      Cargando equipo...
    </p>

    <p v-else-if="errorMessage" class="status">
      {{ errorMessage }}
    </p>

    <template v-else-if="team">
      <section class="team-header">
        <div class="team-image">
          <img :src="team.image" :alt="team.name" />
        </div>

        <div class="team-information">
          <span class="conference">
            {{ team.conference }}
          </span>

          <h1>{{ team.name }}</h1>
          <p>{{ team.city }}</p>

          <button
            v-if="isAuthenticated()"
            class="favorite-btn"
            :class="{ active: isFavorite(team.id) }"
            :disabled="isLoadingFavorites || isToggling"
            :aria-pressed="isFavorite(team.id)"
            @click="handleToggleFavorite"
          >
            {{ isFavorite(team.id)
              ? '♥ En favoritos'
              : '♡ Agregar a favoritos' }}
          </button>
        </div>
      </section>

      <TeamReviews :key="team.id" :team="team" />
    </template>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getTeam } from '../services/teams';
import { useAuth } from '../composables/useAuth';
import { useFavorites } from '../composables/useFavorites';
import TeamReviews from '../components/TeamReviews.vue';

const route = useRoute();

const { isAuthenticated } = useAuth();

const {
  isFavorite,
  isLoadingFavorites,
  toggleTeamFavorite,
} = useFavorites();

const team = ref(null);
const loading = ref(false);
const isToggling = ref(false);
const errorMessage = ref('');

let requestId = 0;

async function loadTeam() {
  const currentRequest = ++requestId;

  loading.value = true;
  errorMessage.value = '';
  team.value = null;

  try {
    const result = await getTeam(route.params.id);

    if (currentRequest === requestId) {
      team.value = result;
    }
  } catch (error) {
    if (currentRequest === requestId) {
      errorMessage.value = 'No se pudo cargar el equipo';
    }
  } finally {
    if (currentRequest === requestId) {
      loading.value = false;
    }
  }
}

async function handleToggleFavorite() {
  if (!team.value || isToggling.value) return;

  isToggling.value = true;

  try {
    await toggleTeamFavorite(team.value.id);
  } catch (error) {
    console.error(error);
  } finally {
    isToggling.value = false;
  }
}

watch(() => route.params.id, loadTeam, { immediate: true });
</script>

<style scoped>
.team-detail {
  max-width: var(--container-width);
  margin: 0 auto;
  padding: 32px 24px 64px;
}

.back-link {
  display: inline-block;
  margin-bottom: 24px;
  font-size: 14px;
  color: var(--text-muted);
}

.back-link:hover {
  color: var(--accent);
}

.team-header {
  display: flex;
  align-items: center;
  gap: 40px;
  padding: 32px;
  margin-bottom: 32px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.team-image {
  width: 220px;
  aspect-ratio: 1;
  flex-shrink: 0;
}

.team-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.conference {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent);
  background: var(--background);
  border: 1px solid var(--border);
  padding: 6px 10px;
  border-radius: 4px;
}

.team-information h1 {
  font-size: clamp(28px, 4vw, 48px);
  letter-spacing: -1.5px;
  margin: 16px 0 8px;
}

.team-information p {
  color: var(--text-muted);
  margin: 0 0 24px;
}

.favorite-btn {
  background: var(--background);
  border-color: var(--border);
}

.favorite-btn.active {
  color: #ff5252;
  border-color: #ff5252;
}

.status {
  padding: 48px;
  text-align: center;
  color: var(--text-muted);
}

@media (max-width: 640px) {
  .team-header {
    flex-direction: column;
    text-align: center;
    gap: 16px;
    padding: 24px;
  }

  .team-image {
    width: 150px;
  }
}
</style>
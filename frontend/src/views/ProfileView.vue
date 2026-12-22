<template>
  <div class="profile-view">
    <p v-if="loading" class="muted">
      Cargando perfil...
    </p>

    <p v-else-if="errorMessage" class="muted">
      {{ errorMessage }}
    </p>

    <template v-else-if="profile">
      <header class="profile-header">
        <div class="avatar">
          {{ profile.username.charAt(0).toUpperCase() }}
        </div>

        <div>
          <h1>{{ profile.username }}</h1>
          <p class="muted">Mi perfil</p>
        </div>
      </header>

      <section class="stats-grid">
        <div class="stat-card">
          <strong>{{ profile.stats.reviewCount }}</strong>
          <span>Reseñas</span>
        </div>

        <div class="stat-card">
          <strong>{{ profile.stats.favoriteCount }}</strong>
          <span>Equipos favoritos</span>
        </div>

        <div class="stat-card">
          <strong>
            {{ profile.stats.averageRating !== null
              ? profile.stats.averageRating.toFixed(1)
              : '—' }}
          </strong>
          <span>Calificación promedio</span>
        </div>
      </section>

      <section class="profile-section">
        <div class="section-header">
          <h2>Mis equipos favoritos</h2>

          <router-link to="/favorites">
            Ver todos
          </router-link>
        </div>

        <p v-if="profile.favorites.length === 0" class="muted">
          Todavía no tienes equipos favoritos.
        </p>

        <div v-else class="favorite-list">
          <router-link
            v-for="team in profile.favorites"
            :key="team.id"
            :to="{ name: 'team-detail', params: { id: team.id } }"
            class="favorite-team"
          >
            <img :src="team.image" :alt="team.name" />
            <span>{{ team.name }}</span>
          </router-link>
        </div>
      </section>

      <section class="profile-section">
        <h2>Mis reseñas</h2>

        <p v-if="profile.reviews.length === 0" class="muted">
          Todavía no has publicado reseñas.
        </p>

        <article
          v-for="review in profile.reviews"
          :key="review.id"
          class="review-card"
        >
          <img
            :src="review.team.image"
            :alt="review.team.name"
          />

          <div>
            <router-link
              :to="{
                name: 'team-detail',
                params: { id: review.team.id }
              }"
            >
              {{ review.team.name }}
            </router-link>

            <div class="stars">
              {{ '★'.repeat(review.rating) }}
              {{ '☆'.repeat(5 - review.rating) }}
            </div>

            <p v-if="review.comment">
              {{ review.comment }}
            </p>
          </div>
        </article>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getMyProfile } from '../services/users';

const profile = ref(null);
const loading = ref(false);
const errorMessage = ref('');

async function loadProfile() {
  loading.value = true;
  errorMessage.value = '';

  try {
    profile.value = await getMyProfile();
  } catch (error) {
    errorMessage.value = 'No se pudo cargar el perfil';
  } finally {
    loading.value = false;
  }
}

onMounted(loadProfile);
</script>

<style scoped>
.profile-view {
  max-width: var(--container-width);
  margin: 0 auto;
  padding: 48px 24px;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 32px;
}

.avatar {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  display: grid;
  place-items: center;
  font-size: 36px;
  font-weight: 800;
}

.profile-header h1 {
  margin: 0;
  font-size: 36px;
}

.muted {
  color: var(--text-muted);
  font-size: 14px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 32px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 24px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}

.stat-card strong {
  font-size: 32px;
}

.stat-card span {
  font-size: 13px;
  color: var(--text-muted);
}

.profile-section {
  margin-bottom: 24px;
  padding: 24px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.profile-section h2 {
  font-size: 20px;
  margin: 0 0 16px;
}

.section-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.favorite-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 16px;
}

.favorite-team {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: var(--background);
  border-radius: var(--radius);
  color: var(--text);
  text-align: center;
  font-size: 12px;
}

.favorite-team img {
  width: 80px;
  height: 80px;
  object-fit: contain;
}

.review-card {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  padding: 20px 0;
  border-bottom: 1px solid var(--border);
}

.review-card:last-child {
  border-bottom: none;
}

.review-card img {
  width: 72px;
  height: 72px;
  object-fit: contain;
}

.review-card p {
  line-height: 1.6;
  color: var(--text-muted);
  overflow-wrap: anywhere;
}

.stars {
  color: #eab54b;
  margin-top: 8px;
}

@media (max-width: 640px) {
  .profile-view {
    padding: 32px 16px;
  }

  .stats-grid {
    gap: 8px;
  }

  .stat-card {
    padding: 12px;
  }

  .stat-card strong {
    font-size: 24px;
  }
}
</style>
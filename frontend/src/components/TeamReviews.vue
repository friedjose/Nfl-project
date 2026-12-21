<template>
  <section class="reviews-layout">
    <aside class="reviews-sidebar">
      <div class="review-panel">
        <h2>Calificaciones</h2>

        <div class="rating-summary">
          <strong>
            {{ stats.total ? stats.average.toFixed(1) : '—' }}
          </strong>
          <span>★</span>
        </div>

        <p class="muted">
          {{ stats.total }} calificaciones
        </p>

        <div class="rating-distribution">
          <div
            v-for="item in ratingDistribution"
            :key="item.stars"
            class="rating-row"
          >
            <span>{{ item.stars }} ★</span>

            <div class="rating-track">
              <div
                class="rating-fill"
                :style="{ width: `${item.percentage}%` }"
              ></div>
            </div>

            <span>{{ item.count }}</span>
          </div>
        </div>
      </div>

      <div class="review-panel">
        <h2>Tu reseña</h2>

        <form
          v-if="isAuthenticated()"
          class="review-form"
          @submit.prevent="handleSave"
        >
          <div class="star-picker">
            <button
              v-for="n in 5"
              :key="n"
              type="button"
              :class="{ selected: n <= rating }"
              :aria-label="`Calificar con ${n} estrellas`"
              :aria-pressed="rating === n"
              :disabled="loading || saving"
              @click="rating = n"
            >
              ★
            </button>
          </div>

          <textarea
            v-model="comment"
            rows="5"
            maxlength="1000"
            placeholder="¿Qué opinas de este equipo?"
            :disabled="loading || saving"
          ></textarea>

          <button
            type="submit"
            :disabled="loading || saving"
          >
            {{ myReview ? 'Actualizar reseña' : 'Publicar reseña' }}
          </button>

          <button
            v-if="myReview"
            type="button"
            class="delete-review-btn"
            :disabled="loading || saving"
            @click="handleDelete"
          >
            Eliminar mi reseña
          </button>
        </form>

        <p v-else class="muted">
          <router-link to="/login">
            Inicia sesión
          </router-link>
          para calificar este equipo.
        </p>

        <p v-if="errorMessage" class="error">
          {{ errorMessage }}
        </p>
      </div>
    </aside>

    <section class="review-panel community">
      <div class="community-header">
        <h2>Reseñas de la afición</h2>

        <select v-model="sortBy" aria-label="Ordenar reseñas">
          <option value="recent">Recientes</option>
          <option value="highest">Mejor calificadas</option>
          <option value="critical">Más críticas</option>
        </select>
      </div>

      <p v-if="loading" class="muted">
        Cargando reseñas...
      </p>

      <p v-else-if="sortedReviews.length === 0" class="muted">
        Todavía no hay reseñas para este equipo.
      </p>

      <article
        v-for="review in sortedReviews"
        v-else
        :key="review.id"
        class="review-card"
      >
        <div class="review-header">
          <div>
            <strong>{{ review.user.username }}</strong>

            <span class="review-stars">
              {{ '★'.repeat(review.rating) }}
              {{ '☆'.repeat(5 - review.rating) }}
            </span>
          </div>

          <span class="review-date">
            {{ formatDate(review.createdAt) }}
          </span>
        </div>

        <p v-if="review.comment">
          {{ review.comment }}
        </p>
      </article>
    </section>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import {
  getTeamReviews,
  saveReview,
  deleteReview,
  getTeamStats,
} from '../services/reviews';
import { useAuth } from '../composables/useAuth';

const props = defineProps({
  team: { type: Object, required: true },
});


const { isAuthenticated, getUserId, token } = useAuth();

const reviews = ref([]);
const loading = ref(false);
const saving = ref(false);
const rating = ref(5);
const comment = ref('');
const errorMessage = ref('');
const stats = ref({ average: 0, total: 0 });

const myReview = computed(() => {
  return reviews.value.find(
    review => review.userId === getUserId()
  ) ?? null;
});

let requestId = 0;

async function loadTeamData() {
  const currentRequest = ++requestId;
  const teamId = props.team.id;

  loading.value = true;
  errorMessage.value = '';
  reviews.value = [];
  stats.value = { average: 0, total: 0 };
  rating.value = 5;
  comment.value = '';

  try {
    const [teamReviews, teamStats] = await Promise.all([
      getTeamReviews(teamId),
      getTeamStats(teamId),
    ]);

    if (currentRequest !== requestId) return;

    reviews.value = teamReviews;
    stats.value = teamStats;

    rating.value = myReview.value?.rating ?? 5;
    comment.value = myReview.value?.comment ?? '';
  } catch (error) {
    if (currentRequest === requestId) {
      errorMessage.value = 'Error al cargar las reseñas';
    }
  } finally {
    if (currentRequest === requestId) {
      loading.value = false;
    }
  }
}

async function handleSave() {
  if (saving.value || loading.value) return;

  const teamId = props.team.id;
  const currentToken = token.value;

  saving.value = true;
  errorMessage.value = '';

  try {
    await saveReview(teamId, rating.value, comment.value);

    if (props.team.id === teamId && token.value === currentToken) {
      await loadTeamData();
    }
  } catch (error) {
    errorMessage.value = 'No se pudo guardar la reseña';
  } finally {
    saving.value = false;
  }
}

async function handleDelete() {
  if (!myReview.value || saving.value || loading.value) return;
  if (!confirm('¿Quieres eliminar tu reseña?')) return;

  const teamId = props.team.id;
  const currentToken = token.value;

  saving.value = true;
  errorMessage.value = '';

  try {
    await deleteReview(myReview.value.id);

    if (props.team.id === teamId && token.value === currentToken) {
      await loadTeamData();
    }
  } catch (error) {
    errorMessage.value = 'No se pudo eliminar la reseña';
  } finally {
    saving.value = false;
  }
}

watch(
  [() => props.team.id, token],
  loadTeamData,
  { immediate: true }
);
const sortBy = ref('recent');

const sortedReviews = computed(() => {
  return [...reviews.value].sort((a, b) => {
    if (sortBy.value === 'critical') {
      return a.rating - b.rating;
    }

    if (sortBy.value === 'highest') {
      return b.rating - a.rating;
    }

    return new Date(b.createdAt) - new Date(a.createdAt);
  });
});

const ratingDistribution = computed(() => {
  return [5, 4, 3, 2, 1].map(stars => {
    const count = reviews.value.filter(
      review => review.rating === stars
    ).length;

    return {
      stars,
      count,
      percentage: reviews.value.length
        ? (count / reviews.value.length) * 100
        : 0,
    };
  });
});

function formatDate(date) {
  return new Date(date).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
</script>
<style scoped>
.reviews-layout {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.reviews-sidebar {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.review-panel {
  padding: 24px;
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: var(--radius);
}

.review-panel h2 {
  font-size: 18px;
  margin: 0 0 20px;
}

.rating-summary {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 36px;
}

.rating-summary span,
.review-stars {
  color: #eab54b;
}

.muted {
  color: var(--text-muted);
  font-size: 13px;
}

.rating-distribution {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 24px;
}

.rating-row {
  display: grid;
  grid-template-columns: 30px 1fr 24px;
  align-items: center;
  gap: 10px;
  font-family: var(--font-mono);
  font-size: 12px;
}

.rating-track {
  height: 8px;
  background: var(--background);
  border-radius: 4px;
  overflow: hidden;
}

.rating-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 4px;
}

.review-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.star-picker {
  display: flex;
  justify-content: center;
  gap: 4px;
}

.star-picker button {
  font-size: 28px;
  padding: 4px;
  background: transparent;
  color: #55595f;
  border: none;
}

.star-picker button.selected {
  color: #eab54b;
}

.review-form textarea {
  width: 100%;
  resize: vertical;
}

.community-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.community-header h2 {
  margin: 0;
}

.community-header select {
  font-size: 12px;
}

.review-card {
  padding: 20px 0;
  border-bottom: 1px solid var(--border);
}

.review-card:last-child {
  border-bottom: none;
}

.review-header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.review-stars {
  display: block;
  font-size: 14px;
  margin-top: 6px;
}

.review-date {
  font-size: 11px;
  font-family: var(--font-mono);
  color: var(--text-muted);
}

.review-card p {
  color: var(--text-muted);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.delete-review-btn {
  background: #381c1c;
  color: #ffb4a9;
}

.error {
  color: #ff8a8a;
  font-size: 13px;
}

@media (max-width: 768px) {
  .reviews-layout {
    grid-template-columns: 1fr;
  }

  .community-header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
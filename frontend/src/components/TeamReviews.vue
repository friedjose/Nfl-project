<template>
<form
  v-if="isAuthenticated()"
  @submit.prevent="handleSave"
  class="review-form"
>
  <label>
    Calificación

    <select
      v-model.number="rating"
      :disabled="loading || saving"
    >
      <option v-for="n in 5" :key="n" :value="n">
        {{ n }} ⭐
      </option>
    </select>
  </label>

  <label>
    Comentario (opcional)

    <textarea
      v-model="comment"
      rows="3"
      maxlength="1000"
      placeholder="¿Qué opinas de este equipo?"
      :disabled="loading || saving"
    ></textarea>
  </label>

  <button type="submit" :disabled="loading || saving">
    {{ myReview ? 'Actualizar reseña' : 'Guardar reseña' }}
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

<p v-else class="hint">
  Inicia sesión para dejar tu reseña.
</p>

<p v-if="errorMessage" class="error">
  {{ errorMessage }}
</p>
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

defineEmits(['close']);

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
</script>
<style scoped>
.reviews-panel {
  background: #111117;
  border: 1px solid #22222c;
  border-radius: 10px;
  padding: 1.5rem;
  max-width: 420px;
  margin: 1.5rem auto;
}
.stats-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #1a1a22;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
}
.avg {
  font-size: 1.5rem;
  font-weight: 700;
}
.count {
  color: #8a8a95;
  font-size: 0.85rem;
}
.review-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.review-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.review-list li {
  border-bottom: 1px solid #22222c;
  padding-bottom: 0.5rem;
}
.hint {
  color: #8a8a95;
  font-size: 0.85rem;
}
.close-btn {
  margin-top: 1rem;
  background: #1a1a22;
  color: #ccc;
}
.delete-review-btn {
  background: #3a1a1a;
  color: #ff8a8a;
}

.error {
  color: #ff8a8a;
  font-size: 0.85rem;
}
</style>

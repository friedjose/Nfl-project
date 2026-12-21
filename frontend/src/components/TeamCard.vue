<template>
  <article class="team-card">
    <button
      type="button"
      class="poster-button"
      @click="$emit('select')"
    >
      <img
        :src="team.image"
        :alt="team.name"
        loading="lazy"
      />

      <span class="conference">
        {{ team.conference }}
      </span>

      <span class="team-info">
        <span class="team-name">{{ team.name }}</span>
        <span class="team-city">{{ team.city }}</span>
      </span>
    </button>

    <button
      v-if="isAuthenticated()"
      type="button"
      class="favorite-btn"
      :class="{ active: isFavorite(team.id) }"
      :disabled="isLoadingFavorites || isToggling"
      :aria-pressed="isFavorite(team.id)"
      :aria-label="isFavorite(team.id)
        ? 'Quitar de favoritos'
        : 'Agregar a favoritos'"
      @click.stop="handleToggleFavorite"
    >
      {{ isFavorite(team.id) ? '♥' : '♡' }}
    </button>
  </article>
</template>

<script setup>
import { ref } from 'vue';
import { useAuth } from '../composables/useAuth';
import { useFavorites } from '../composables/useFavorites';


const props = defineProps({
  team: { type: Object, required: true },
});

const { isAuthenticated } = useAuth();

const {
  isFavorite,
  isLoadingFavorites,
  toggleTeamFavorite,
} = useFavorites();

const isToggling = ref(false);

defineEmits(['select']);

async function handleToggleFavorite() {
  if (isToggling.value) return;

  isToggling.value = true;

  try {
    await toggleTeamFavorite(props.team.id);
  } catch (error) {
    console.error(error);
  } finally {
    isToggling.value = false;
  }
}
</script>

<style scoped>
.team-card {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  transition: transform 0.2s, border-color 0.2s;
}

.team-card:hover {
  transform: translateY(-4px);
  border-color: var(--accent);
}

.poster-button {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 2 / 3;
  padding: 0;
  border: none;
  background: var(--surface);
  color: var(--text);
  text-align: left;
  overflow: hidden;
  border-radius: 0;
}

.poster-button img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.poster-button::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.95),
    rgba(0, 0, 0, 0.35) 35%,
    transparent 70%
  );
}

.conference {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1;
  background: rgba(25, 28, 30, 0.85);
  padding: 5px 8px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 11px;
}

.team-info {
  position: absolute;
  bottom: 18px;
  left: 14px;
  right: 14px;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.team-name {
  font-size: 18px;
  font-weight: 700;
}

.team-city {
  font-family: var(--font-mono);
  color: #c3c6d1;
  font-size: 11px;
}

.favorite-btn {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  padding: 0;
  background: rgba(15, 17, 18, 0.85);
  border: 1px solid var(--border);
  border-radius: 50%;
  color: white;
  font-size: 24px;
}

.favorite-btn.active {
  color: #ff5252;
}
</style>
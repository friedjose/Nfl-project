<template>
  <div class="favorites-view">
    <header class="page-header">
      <h1>Mis favoritos</h1>
      <p>{{ favoriteTeams.length }} equipos guardados</p>
    </header>

    <p v-if="loading || isLoadingFavorites" class="status">
      Cargando favoritos...
    </p>

    <p v-else-if="errorMessage" class="status">
      {{ errorMessage }}
    </p>

    <div v-else-if="favoriteTeams.length === 0" class="empty-state">
      <span class="empty-icon">♡</span>

      <h2>Todavía no tienes favoritos</h2>

      <p>Descubre equipos y guarda los que más te gustan.</p>

      <router-link to="/" class="explore-link">
        Explorar equipos
      </router-link>
    </div>

    <div v-else class="grid">
      <TeamCard
        v-for="team in favoriteTeams"
        :key="team.id"
        :team="team"
        @select="openTeam(team)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getTeams } from '../services/teams';
import { useFavorites } from '../composables/useFavorites';
import TeamCard from '../components/TeamCard.vue';

const router = useRouter();

const { favoriteIds, isLoadingFavorites } = useFavorites();

const teams = ref([]);
const loading = ref(false);
const errorMessage = ref('');

const favoriteTeams = computed(() => {
  return teams.value.filter(team =>
    favoriteIds.value.includes(team.id)
  );
});

async function loadTeams() {
  loading.value = true;
  errorMessage.value = '';

  try {
    const response = await getTeams(1, 100);
    teams.value = response.data;
  } catch (error) {
    errorMessage.value = 'No se pudieron cargar los equipos';
  } finally {
    loading.value = false;
  }
}

function openTeam(team) {
  router.push({
    name: 'team-detail',
    params: { id: team.id },
  });
}

onMounted(loadTeams);
</script>

<style scoped>
.favorites-view {
  max-width: var(--container-width);
  margin: 0 auto;
  padding: 48px 24px 64px;
}

.page-header {
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: 36px;
  letter-spacing: -1.5px;
  margin: 0 0 12px;
}

.page-header p {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-muted);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 20px;
}

.status,
.empty-state {
  text-align: center;
  color: var(--text-muted);
  padding: 64px 24px;
}

.empty-icon {
  font-size: 64px;
  color: var(--accent);
}

.empty-state h2 {
  color: var(--text);
  font-size: 22px;
}

.explore-link {
  display: inline-block;
  margin-top: 16px;
  background: var(--primary);
  color: white;
  border-radius: var(--radius);
  padding: 12px 20px;
}

@media (max-width: 640px) {
  .favorites-view {
    padding: 32px 16px;
  }

  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}
</style>
<template>
  <div class="teams-view">
    <section class="hero">
      <h1>Explora la NFL</h1>
      <p>
        Descubre equipos, comparte tus opiniones
        y guarda tus favoritos.
      </p>
    </section>

    <section class="toolbar">
      <input
        v-model="search"
        type="search"
        placeholder="Buscar equipos, ciudades..."
        aria-label="Buscar equipos"
      />

      <div class="toolbar-actions">
        <span class="team-count">
          {{ filteredTeams.length }} equipos
        </span>

        <button v-if="isAdmin()" @click="openCreateForm">
          + Nuevo equipo
        </button>
      </div>
    </section>

    <p v-if="loading" class="status">
      Cargando equipos...
    </p>

    <p v-else-if="filteredTeams.length === 0" class="status">
      No se encontraron equipos.
    </p>

    <div v-else class="grid">
      <div
        v-for="team in filteredTeams"
        :key="team.id"
        class="card-wrapper"
      >
        <TeamCard
            :team="team"
            @select="openTeam(team)"
          />

        <div class="card-actions" v-if="isAdmin()">
          <button
            class="secondary"
            @click="openEditForm(team)"
          >
            Editar
          </button>

          <button
            class="danger"
            @click="handleDelete(team.id)"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showForm && isAdmin()"
        class="dialog-overlay"
        @click.self="closeForm"
      >
        <div class="dialog-content" role="dialog" aria-label="Gestionar equipo">
          <TeamForm
            :team="editingTeam"
            @submit="handleFormSubmit"
            @cancel="closeForm"
          />
        </div>
      </div>

      <div
        v-if="showReviews"
        class="dialog-overlay"
        @click.self="closeReviews"
      >
        <div class="dialog-content" role="dialog" aria-label="Reseñas del equipo">
          <TeamReviews
            :team="reviewingTeam"
            @close="closeReviews"
          />
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import TeamCard from '../components/TeamCard.vue';
import TeamForm from '../components/TeamForm.vue';
import { getTeams, createTeam, updateTeam, deleteTeam } from '../services/teams';
import { useAuth } from '../composables/useAuth';
import TeamReviews from '../components/TeamReviews.vue';
import { useFavorites } from '../composables/useFavorites';


const showReviews = ref(false);
const reviewingTeam = ref(null);

const { isAdmin, token } = useAuth();
const { loadFavorites } = useFavorites();


const teams = ref([]);
const search = ref('');
const loading = ref(false);

const showForm = ref(false);
const editingTeam = ref(null);

const router = useRouter();

function openTeam(team) {
  router.push({
    name: 'team-detail',
    params: { id: team.id },
  });
}

async function loadTeams() {
  loading.value = true;

  try {
    const res = await getTeams(1, 100);
    teams.value = res.data;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
}

const filteredTeams = computed(() => {
  const query = search.value.trim().toLowerCase();

  return teams.value.filter(team =>
    [team.name, team.city, team.conference]
      .join(' ')
      .toLowerCase()
      .includes(query)
  );
});

function openCreateForm() {
  if (!isAdmin()) return;

  editingTeam.value = null;
  showForm.value = true;
}

function openEditForm(team) {
  if (!isAdmin()) return;

  editingTeam.value = team;
  showForm.value = true;
}

function closeForm() {
  showForm.value = false;
  editingTeam.value = null;
}

async function handleFormSubmit(data) {
  if (!isAdmin()) return;
  try {
    if (editingTeam.value) {
      await updateTeam(editingTeam.value.id, data);
    } else {
      await createTeam(data);
    }
    closeForm();
    loadTeams();
  } catch (err) {
    console.error(err);
  }
}

async function handleDelete(id) {
  if (!isAdmin()) return;

  if (!confirm('¿Seguro que quieres eliminar este equipo?')) return;

  try {
    await deleteTeam(id);
    loadTeams();
  } catch (err) {
    console.error(err);
  }
}

function openReviews(team) {
  reviewingTeam.value = team;
  showReviews.value = true;
}

function closeReviews() {
  showReviews.value = false;
  reviewingTeam.value = null;
}

onMounted(loadTeams)
watch(token, () => {
  loadFavorites();
}, { immediate: true });
</script>

<style scoped>
.teams-view {
  max-width: var(--container-width);
  margin: 0 auto;
  padding: 56px 24px 64px;
}

.hero {
  text-align: center;
  max-width: 640px;
  margin: 0 auto 48px;
}

.hero h1 {
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 800;
  letter-spacing: -1.5px;
  margin: 0 0 16px;
}

.hero p {
  color: var(--text-muted);
  line-height: 1.6;
  margin: 0;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
}

.toolbar input {
  width: 100%;
  max-width: 380px;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.team-count {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 20px;
}

.card-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.card-actions button {
  flex: 1;
  font-size: 12px;
}

.secondary {
  background: var(--surface);
  border-color: var(--border);
}

.danger {
  background: #381c1c;
  color: #ffb4a9;
}

.status {
  color: var(--text-muted);
  text-align: center;
  padding: 48px 0;
}

.dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 24px;
}

.dialog-content {
  width: min(100%, 520px);
  max-height: calc(100dvh - 48px);
  overflow-y: auto;
}

@media (max-width: 640px) {
  .teams-view {
    padding: 32px 16px;
  }

  .hero {
    margin-bottom: 32px;
  }

  .toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .toolbar input {
    max-width: none;
  }

  .toolbar-actions {
    justify-content: space-between;
  }

  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}
</style>
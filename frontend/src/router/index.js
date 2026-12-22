import { createRouter, createWebHistory } from 'vue-router';
import TeamsView from '../views/TeamsViews.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import { useAuth } from '../composables/useAuth';
import TeamDetailView from '../views/TeamDetailView.vue';
import FavoritesView from '../views/FavoritesView.vue';
import ProfileView from '../views/ProfileView.vue';
const routes = [
  { path: '/', name: 'teams', component: TeamsView },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/register', name: 'register', component: RegisterView },
  { path: '/teams/:id', name: 'team-detail', component: TeamDetailView,},
  {path: '/favorites', name: 'favorites', component: FavoritesView, meta: { requiresAuth: true },},
  {path: '/profile', name: 'profile', component: ProfileView, meta: { requiresAuth: true },},
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});
router.beforeEach(to => {
  const { isAuthenticated } = useAuth();

  if (to.meta.requiresAuth && !isAuthenticated()) {
    return { name: 'login' };
  }
});

export default router;
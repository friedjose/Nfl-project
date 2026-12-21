import { ref } from 'vue';
import { getMyFavorites, toggleFavorite } from '../services/favorites';
import { useAuth } from './useAuth';

const favoriteIds = ref([]);
const isLoadingFavorites = ref(false);

export function useFavorites() {
  const { token } = useAuth();

  async function loadFavorites() {
    const currentToken = token.value;

    favoriteIds.value = [];
    isLoadingFavorites.value = false;

    if (!currentToken) return;

    isLoadingFavorites.value = true;

    try {
      const favorites = await getMyFavorites();

      if (token.value === currentToken) {
        favoriteIds.value = favorites.map(favorite => favorite.teamId);
      }
    } catch (error) {
      console.error(error);
    } finally {
      if (token.value === currentToken) {
        isLoadingFavorites.value = false;
      }
    }
  }

  function isFavorite(teamId) {
    return favoriteIds.value.includes(teamId);
  }

  async function toggleTeamFavorite(teamId) {
    const currentToken = token.value;

    if (!currentToken) return;

    const result = await toggleFavorite(teamId);

    if (token.value !== currentToken) return;

    if (result.favorited) {
      if (!isFavorite(teamId)) {
        favoriteIds.value.push(teamId);
      }
    } else {
      favoriteIds.value = favoriteIds.value.filter(id => id !== teamId);
    }
  }

  return {
    favoriteIds,
    isLoadingFavorites,
    loadFavorites,
    isFavorite,
    toggleTeamFavorite,
  };
}
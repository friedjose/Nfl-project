import { useAuth } from '../composables/useAuth';

const API_URL = import.meta.env.VITE_API_URL;
const { authHeader } = useAuth();

export async function getMyProfile() {
  const res = await fetch(`${API_URL}/users/me`, {
    headers: authHeader(),
  });

  if (!res.ok) {
    throw new Error('Error al obtener el perfil');
  }

  return res.json();
}
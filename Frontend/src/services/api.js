import { API_BASE_URL } from '../constants/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...options,
  });
  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new Error(body?.message || body?.error || `Request failed (${response.status})`);
  }

  return body;
}

const jsonRequest = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const authService = {
  getUser: () => request('/auth/user'),
  login: (credentials) => request('/auth/login', jsonRequest('POST', credentials)),
  signup: (details) => request('/auth/signup', jsonRequest('POST', details)),
  logout: () => request('/auth/logout'),
  googleLoginUrl: `${API_BASE_URL}/auth/google`,
};

export const dishService = {
  async getDishes() {
    const response = await request('/dish/getDish');
    return response.data || [];
  },
  async generateNamedRecipe(id) {
    const response = await request('/dish/generateRecipeName', jsonRequest('POST', { id }));
    return response.recipe;
  },
  async generateRecipe(formData) {
    const response = await request('/dish/generateRecipe', { method: 'POST', body: formData });
    return { ...response.recipe, imageUrl: response.imageUrl };
  },
  async getFavorites(userId) {
    const response = await request(`/dish/save/${encodeURIComponent(userId)}`);
    return response.data || [];
  },
  async saveFavorite(userId, formData) {
    return request(`/dish/save/${encodeURIComponent(userId)}`, { method: 'POST', body: formData });
  },
  async removeFavorite(userId, dishId) {
    return request(`/dish/remove/${encodeURIComponent(userId)}/${encodeURIComponent(dishId)}`, {
      method: 'DELETE',
    });
  },
  async getFavoriteRecipe(userId, dishId) {
    const response = await request(`/dish/get/${encodeURIComponent(userId)}/${encodeURIComponent(dishId)}`);
    return response.data;
  },
};

export const communityService = {
  getPosts: () => request('/community/getpost'),
  createPost: (userId, formData) => request(`/community/addpost/${encodeURIComponent(userId)}`, {
    method: 'POST',
    body: formData,
  }),
  async toggleLike(postId, userId) {
    const response = await request(`/community/${encodeURIComponent(postId)}/like`, jsonRequest('POST', { userId }));
    return response.likes;
  },
};

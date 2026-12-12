const configuredApiUrl = import.meta.env.VITE_API_URL
  || (import.meta.env.PROD ? 'https://cookverse.onrender.com' : 'http://localhost:3000');

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, '');

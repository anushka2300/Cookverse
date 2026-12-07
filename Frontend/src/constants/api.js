const configuredApiUrl = import.meta.env.VITE_API_URL || 'https://cookverse.onrender.com';

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, '');

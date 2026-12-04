const API_BASE = '/api/v1';

export function getStoredToken() {
  return localStorage.getItem('elearn_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('elearn_token', token);
  } else {
    localStorage.removeItem('elearn_token');
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'Erro ao comunicar com o servidor.');
  }

  return data;
}

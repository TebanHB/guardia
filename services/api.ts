import { getAuthToken } from '@/contexts/auth-context';
import { config } from '@/config/env';

// Configuración base de la API desde variables de entorno
const API_BASE_URL = config.apiBaseUrl;

// Tipos para las opciones de fetch
interface FetchOptions extends RequestInit {
  requiresAuth?: boolean;
}

/**
 * Interceptor HTTP que agrega automáticamente el token de autorización
 * a todas las peticiones que lo requieran
 */
export async function apiFetch(endpoint: string, options: FetchOptions = {}) {
  const { requiresAuth = true, headers = {}, ...restOptions } = options;

  // Headers base con tipo flexible
  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  // Agregar token de autorización si es necesario
  if (requiresAuth) {
    const token = await getAuthToken();
    if (token) {
      baseHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  // URL completa
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers: baseHeaders,
    });

    // Si el token expiró (401), podrías manejarlo aquí
    if (response.status === 401) {
      // TODO: Opcional - Redirigir al login o refrescar token
      console.warn('Token expired or invalid');
    }

    return response;
  } catch (error) {
    console.error('API Fetch Error:', error);
    throw error;
  }
}

/**
 * Métodos HTTP helper con el interceptor incluido
 */
export const api = {
  // GET request
  get: async <T = any>(endpoint: string, options?: FetchOptions): Promise<T> => {
    const response = await apiFetch(endpoint, {
      method: 'GET',
      ...options,
    });

    if (!response.ok) {
      throw new Error(`GET ${endpoint} failed: ${response.statusText}`);
    }

    return response.json();
  },

  // POST request
  post: async <T = any>(endpoint: string, data?: any, options?: FetchOptions): Promise<T> => {
    const response = await apiFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...options,
    });

    if (!response.ok) {
      throw new Error(`POST ${endpoint} failed: ${response.statusText}`);
    }

    return response.json();
  },

  // PUT request
  put: async <T = any>(endpoint: string, data?: any, options?: FetchOptions): Promise<T> => {
    const response = await apiFetch(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      ...options,
    });

    if (!response.ok) {
      throw new Error(`PUT ${endpoint} failed: ${response.statusText}`);
    }

    return response.json();
  },

  // PATCH request
  patch: async <T = any>(endpoint: string, data?: any, options?: FetchOptions): Promise<T> => {
    const response = await apiFetch(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
      ...options,
    });

    if (!response.ok) {
      throw new Error(`PATCH ${endpoint} failed: ${response.statusText}`);
    }

    return response.json();
  },

  // DELETE request
  delete: async <T = any>(endpoint: string, options?: FetchOptions): Promise<T> => {
    const response = await apiFetch(endpoint, {
      method: 'DELETE',
      ...options,
    });

    if (!response.ok) {
      throw new Error(`DELETE ${endpoint} failed: ${response.statusText}`);
    }

    return response.json();
  },
};

/**
 * Ejemplos de uso:
 *
 * // GET con autenticación automática
 * const users = await api.get('/users');
 *
 * // POST con autenticación automática
 * const newUser = await api.post('/users', { name: 'John' });
 *
 * // GET sin autenticación (endpoint público)
 * const publicData = await api.get('/public/info', { requiresAuth: false });
 *
 * // PUT con headers personalizados
 * const updated = await api.put('/users/123', data, {
 *   headers: { 'X-Custom-Header': 'value' }
 * });
 */

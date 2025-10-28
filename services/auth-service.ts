import { api } from './api';
import { LoginCredentials, LoginResponse } from '@/types/user';

/**
 * Servicio de autenticación
 * Ejemplo de cómo usar el interceptor HTTP con el token automático
 */
export const authService = {
  /**
   * Login - No requiere autenticación
   */
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    return api.post('/auth/login', credentials, { requiresAuth: false });
  },

  /**
   * Obtener perfil del usuario - Requiere autenticación (automática)
   */
  getProfile: async () => {
    return api.get('/auth/profile');
  },

  /**
   * Actualizar perfil - Requiere autenticación (automática)
   */
  updateProfile: async (data: any) => {
    return api.put('/auth/profile', data);
  },

  /**
   * Refrescar token - Requiere autenticación (automática)
   */
  refreshToken: async () => {
    return api.post('/auth/refresh');
  },
};

/**
 * Ejemplo de uso en un componente:
 *
 * import { authService } from '@/services/auth-service';
 * import { useAuth } from '@/contexts/auth-context';
 *
 * function MyComponent() {
 *   const { token } = useAuth();
 *
 *   const loadProfile = async () => {
 *     try {
 *       const profile = await authService.getProfile();
 *       console.log('Profile:', profile);
 *     } catch (error) {
 *       console.error('Error loading profile:', error);
 *     }
 *   };
 *
 *   return <Button onPress={loadProfile}>Load Profile</Button>;
 * }
 */

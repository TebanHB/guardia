import { AuthState, LoginCredentials, User } from '@/types/user';
import { api } from '@/services/api';
import * as SecureStore from 'expo-secure-store';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface AuthContextType extends User, AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Cargar token y usuario al iniciar la app
  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      const userJson = await SecureStore.getItemAsync(USER_KEY);

      if (token && userJson) {
        const user = JSON.parse(userJson) as User;
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        setAuthState((prev) => ({ ...prev, isLoading: false }));
      }
    } catch (error) {
      console.error('Error loading auth:', error);
      setAuthState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      setAuthState((prev) => ({ ...prev, isLoading: true }));

      // Usar el interceptor API sin autenticación (requiresAuth: false)
      const response = await api.post('/guard-login', credentials, { requiresAuth: false });

      console.log('Login response:', JSON.stringify(response, null, 2));

      // Validar que la respuesta tenga el formato correcto
      if (!response || typeof response !== 'object') {
        throw new Error('Respuesta inválida del servidor');
      }

      // Extraer data del response (tu backend envuelve todo en "data")
      const responseData = response.data || response;

      // Extraer token y usuario - tu backend los tiene en data.data.token y data.data.user
      const token = responseData.token || '';
      const user = responseData.user || null;

      if (!token || typeof token !== 'string') {
        console.error('Token inválido:', token);
        console.error('Response completo:', response);
        throw new Error('Token no recibido del servidor');
      }

      if (!user || typeof user !== 'object') {
        console.error('Usuario inválido:', user);
        console.error('Response completo:', response);
        throw new Error('Datos de usuario no recibidos del servidor');
      }

      // Mapear los campos del usuario del backend a nuestro formato
      const mappedUser: User = {
        id: user.id || '',
        first_name: user.name || '',
        second_name: user.middle_name || '',
        father_name: user.last_name || '',
        mother_name: user.mother_last_name || '',
        ci: user.ci || '',
        email: user.email || '',
      };

      // Guardar token y usuario (asegurando que son strings)
      await SecureStore.setItemAsync(TOKEN_KEY, String(token));
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(mappedUser));

      setAuthState({
        user: mappedUser,
        token: String(token),
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      setAuthState((prev) => ({ ...prev, isLoading: false }));
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      // Eliminar token y usuario del almacenamiento
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);

      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error during logout:', error);
      throw error;
    }
  }, []);

  const value: AuthContextType = useMemo(
    () => ({
      ...authState,
      // Propiedades del usuario (con valores por defecto si no hay usuario)
      first_name: authState.user?.first_name || '',
      second_name: authState.user?.second_name || '',
      father_name: authState.user?.father_name || '',
      mother_name: authState.user?.mother_name || '',
      ci: authState.user?.ci || '',
      email: authState.user?.email,
      id: authState.user?.id || '',
      login,
      logout,
    }),
    [authState, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook personalizado para usar el contexto
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Función para obtener el token (útil para el interceptor)
export async function getAuthToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
}

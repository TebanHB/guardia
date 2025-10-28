import Constants from 'expo-constants';

interface AppConfig {
  apiBaseUrl: string;
  apiTimeout: number;
  enableLogs: boolean;
}

const extra = Constants.expoConfig?.extra || {};

/**
 * Configuración centralizada de variables de entorno
 * Las variables se definen en app.config.js y se leen desde .env
 */
export const config: AppConfig = {
  apiBaseUrl: extra.apiBaseUrl || 'https://tu-api.com/api',
  apiTimeout: parseInt(extra.apiTimeout || '30000', 10),
  enableLogs: extra.enableLogs === 'true',
};

/**
 * Ejemplo de uso:
 *
 * import { config } from '@/config/env';
 *
 * const response = await fetch(config.apiBaseUrl + '/users');
 *
 * if (config.enableLogs) {
 *   console.log('Response:', response);
 * }
 */

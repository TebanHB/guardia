import { ThemedInput } from '@/components/themed-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { useKeyboardVisible } from '@/hooks/use-keyboard-visible';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';

// Componente memoizado para el fondo - evita re-renders innecesarios
const BackgroundImage = memo(({ opacity }: { opacity: Animated.Value }) => (
  <Animated.View style={[styles.backgroundImage, { opacity }]}>
    <ImageBackground
      source={require('@/assets/images/guardia-background.png')}
      style={styles.backgroundImageInner}
      resizeMode="cover"
      imageStyle={styles.imageStyle}>
      <ThemedView style={styles.overlay} />
      {/* Degradado en la parte inferior */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0.95)']}
        style={styles.gradient}
        locations={[0, 0.4, 0.7, 1]}
      />
    </ImageBackground>
  </Animated.View>
));

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const isKeyboardVisible = useKeyboardVisible();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: isKeyboardVisible ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isKeyboardVisible]);

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, router]);

  // Memoiza la función de login para evitar recrearla en cada render
  const handleLogin = useCallback(async () => {
    if (!email || !password) {
      alert('Por favor completa todos los campos');
      return;
    }

    setError('');

    try {
      await login({ email, password });
      // El redirect lo maneja el useEffect de arriba cuando isAuthenticated cambie
    } catch (err) {
      setError('Error al iniciar sesión. Verifica tus credenciales.');
      console.error('Login error:', err);
    }
  }, [email, password, login]);

  const handleRecovery = useCallback(() => {
    alert('Recuperar contraseña');
  }, []);

  const dismissKeyboard = useCallback(() => {
    Keyboard.dismiss();
  }, []);

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}>
        <ThemedView style={styles.containerTransparent}>
          {/* Imagen de fondo - componente memoizado con animación */}
          <BackgroundImage opacity={fadeAnim} />

          {/* Contenido del formulario */}
          <ThemedView style={[styles.content, isKeyboardVisible && styles.contentKeyboardVisible, styles.transparentBg]}>
            <ThemedView style={styles.logoContainerTransparent}>
              <ThemedText style={styles.welcomeText}>Bienvenido a</ThemedText>
              <ThemedText style={styles.brandText}>CONDATY</ThemedText>
              <ThemedText style={styles.guardiaText}>GUARDIA</ThemedText>
            </ThemedView>

            {/* Formulario */}
            <ThemedView style={styles.formContainerTransparent}>
              <ThemedInput
                value={email}
                onChangeText={setEmail}
                placeholder="Carnet de identidad"
                keyboardType="numeric"
                autoCapitalize="none"
                type="rounded"
              />

              <ThemedInput
                value={password}
                onChangeText={setPassword}
                placeholder="Contraseña"
                secureTextEntry
                type="rounded"
              />

              {/* Botón de login */}
              <Pressable
                style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                onPress={handleLogin}
                disabled={isLoading}>
                <ThemedText style={styles.loginButtonText}>
                  {isLoading ? 'Iniciando sesión...' : 'Iniciar sesión'}
                </ThemedText>
              </Pressable>

              {/* Link de recuperación */}
              <ThemedView style={styles.recoveryContainerTransparent}>
                <ThemedText style={styles.recoveryText}>
                  ¿Olvidaste tu contraseña?{' '}
                </ThemedText>
                <Pressable onPress={handleRecovery}>
                  <ThemedText style={styles.recoveryLink}>Recuperar</ThemedText>
                </Pressable>
              </ThemedView>

              {/* Términos y condiciones */}
              <ThemedView style={styles.termsContainerTransparent}>
                <ThemedText style={styles.termsText}>
                  Al iniciar sesión aceptas los{' '}
                  <ThemedText style={styles.termsLink}>términos y condiciones</ThemedText> y
                  nuestras{' '}
                  <ThemedText style={styles.termsLink}>políticas de privacidad</ThemedText>
                </ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  containerTransparent: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  transparentBg: {
    backgroundColor: 'transparent',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  backgroundImageInner: {
    flex: 1,
  },
  imageStyle: {
    opacity: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '60%',
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  contentKeyboardVisible: {
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainerTransparent: {
    alignItems: 'center',
    marginBottom: 40,
    backgroundColor: 'transparent',
  },
  welcomeText: {
    fontSize: 18,
    marginBottom: 8,
    opacity: 0.9,
  },
  logo: {
    width: 60,
    height: 60,
    marginVertical: 8,
  },
  brandText: {
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  guardiaText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10b981',
    letterSpacing: 1,
  },
  formContainer: {
    gap: 16,
  },
  formContainerTransparent: {
    gap: 16,
    backgroundColor: 'transparent',
  },
  loginButton: {
    backgroundColor: '#10b981',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 8,
  },
  loginButtonDisabled: {
    backgroundColor: '#6b7280',
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  recoveryContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  recoveryContainerTransparent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: 'transparent',
  },
  recoveryText: {
    fontSize: 14,
  },
  recoveryLink: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  termsContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  termsContainerTransparent: {
    marginTop: 16,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  termsText: {
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 18,
  },
  termsLink: {
    color: '#10b981',
    textDecorationLine: 'underline',
  },
});

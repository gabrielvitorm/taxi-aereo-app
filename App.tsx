import 'react-native-gesture-handler';
import { registerRootComponent } from 'expo';
import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { initDatabase, seedDatabase } from './src/database/database';
import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';
import { colors } from './src/theme/colors';

function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      initDatabase();
      seedDatabase();
      setReady(true);
    } catch (e: any) {
      console.error('Erro ao inicializar o banco:', e);
      setError(e.message);
    }
  }, []);

  if (error) return (
    <View style={styles.center}>
      <Text style={styles.errorText}>Erro ao iniciar: {error}</Text>
    </View>
  );

  if (!ready) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.loadingText}>Carregando SkyTaxi...</Text>
    </View>
  );

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="light" />
        <AppNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

registerRootComponent(App);

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background, padding: 20 },
  loadingText: { marginTop: 16, color: colors.textSecondary, fontSize: 14 },
  errorText: { color: colors.danger, fontSize: 14, textAlign: 'center' },
});

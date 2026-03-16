/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

// removed NewAppScreen to use a compact TopArea placeholder
import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, useColorScheme, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import store from './src/store/store';
import AppNavigator from './src/navigation/AppNavigator';
import { createTamagui, TamaguiProvider } from 'tamagui';
import { defaultConfig } from '@tamagui/config/v4';
import {
  ThemeProvider,
  lightTheme,
  darkTheme,
  useTheme,
  useAppTheme,
} from './src/theme';
const config = createTamagui(defaultConfig);
type Conf = typeof config;

declare module '@tamagui/core' {
  interface TamaguiCustomConfig extends Conf {}
}

// Root app component - initializes Redux, theme, and navigation providers
function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <TamaguiProvider config={config}>
          <SafeAreaProvider>
            <ThemedStatusBar />
            <AppNavigator />
          </SafeAreaProvider>
        </TamaguiProvider>
      </ThemeProvider>
    </Provider>
  );
}

// Status bar component - adapts color based on current theme (light/dark mode)
const ThemedStatusBar = () => {
  const { mode } = useTheme();
  const theme = useAppTheme();
  useEffect(() => {
    console.log('mode', mode);
  }, [mode]);
  return (
    <StatusBar
      barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
      backgroundColor={theme.background}
      translucent={false}
    />
  );
};
export default App;

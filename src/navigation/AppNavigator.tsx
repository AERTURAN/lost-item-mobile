import React, { useEffect, useRef, useState } from 'react';
import {
  getStateFromPath,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import SplashScreen from '../screens/SplashScreen';
import AssignQrScreen from '../screens/AssignQrScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import AuthTabs from './AuthTabs';
import { Linking, Platform, useColorScheme } from 'react-native';
import { useAppTheme, useTheme } from '../theme';
import store from '../store/store';
import { NavigationGuardContext } from './NavigationGuardContext';

const Stack = createNativeStackNavigator();

// Main navigation controller - routes between auth flow and app screens based on login state and deep links
export default function AppNavigator() {
  const [pendingLink, setPendingLink] = useState<string | null>(null);
  const isLoggedIn = useSelector((state: any) => state.user.isLoggedIn);
  const pendingLinkRef = useRef<string | null>(null);
  const initialNavigationDoneRef = useRef(false);
  const deeplinkCheckCompletedRef = useRef(false);

  const linking = {
    prefixes: ['myapp://'],
    config: {
      screens: {
        AssignQr: {
          path: 'AssignQr',
          parse: {
            hash: (hash: string) => hash,
          },
        },
      },
    },

    async getInitialURL() {
      const url = await Linking.getInitialURL();

      deeplinkCheckCompletedRef.current = true;

      if (!url) return null;

      if (!isLoggedIn) {
        pendingLinkRef.current = url;
        return null;
      }

      initialNavigationDoneRef.current = true;
      return url;
    },
    subscribe(listener: any) {
      const onReceiveURL = ({ url }) => {
        if (!isLoggedIn) {
          pendingLinkRef.current = url;
          return;
        }
        listener(url);
      };

      const subscription = Linking.addEventListener('url', onReceiveURL);
      return () => subscription.remove();
    },
  };

  const theme = useAppTheme();
  let isDark = false;
  try {
    const ctx = useTheme();
    const scheme = useColorScheme();
    isDark = ctx.mode === 'system' ? scheme === 'dark' : ctx.mode === 'dark';
  } catch (e) {
    isDark = false;
  }

  const navTheme = {
    dark: isDark,
    colors: {
      primary: theme.primary,
      background: theme.background,
      card: theme.surface,
      text: theme.textPrimary,
      border: theme.border,
      notification: theme.primary,
    },
    fonts: {
      regular: Platform.OS === 'ios' ? 'System' : 'sans-serif',
      medium: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
      heavy: Platform.OS === 'ios' ? 'System' : 'sans-serif-condensed',
    },
  };
  useEffect(() => {
    if (isLoggedIn && pendingLinkRef.current) {
      initialNavigationDoneRef.current = true;
      Linking.openURL(pendingLinkRef.current);
      pendingLinkRef.current = null;
    }
  }, [isLoggedIn]);

  return (
    <NavigationGuardContext.Provider value={{ initialNavigationDoneRef }}>
      <NavigationContainer theme={navTheme} linking={linking}>
        <SafeAreaView
          style={{
            flex: 1,
            paddingBottom: 0,
            backgroundColor: theme.surface,
          }}
        >
          <Stack.Navigator
            initialRouteName="Splash"
            screenOptions={{ headerShown: false }}
          >
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="AssignQr" component={AssignQrScreen} />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
            />
            <Stack.Screen
              name="ResetPassword"
              component={ResetPasswordScreen}
            />
            <Stack.Screen name="Main" component={AuthTabs} />
          </Stack.Navigator>
        </SafeAreaView>
      </NavigationContainer>
    </NavigationGuardContext.Provider>
  );
}

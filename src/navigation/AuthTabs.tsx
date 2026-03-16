import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ScanScreen from '../screens/ScanScreen';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector } from 'react-redux';
import { useAppTheme, useTheme } from '../theme';
import { useColorScheme } from 'react-native';

const Tab = createBottomTabNavigator();

// Bottom tab navigator for authenticated screens - routes between Home, Scan, and Profile
const TabBarIconHome = (props: {
  focused: boolean;
  color: string;
  size: number;
}) => {
  return (
    <Icon
      name={props.focused ? 'home' : 'home-outline'}
      color={props.color}
      size={props.size}
    />
  );
};
const TabBarIconProfile = (props: {
  focused: boolean;
  color: string;
  size: number;
}) => {
  return (
    <Icon
      name={props.focused ? 'person' : 'person-outline'}
      color={props.color}
      size={props.size}
    />
  );
};
const TabBarIconScanner = (props: {
  focused: boolean;
  color: string;
  size: number;
}) => {
  return (
    <Icon
      name={props.focused ? 'scan-circle' : 'scan'}
      color={props.color}
      size={props.size}
    />
  );
};
export default function AuthTabs() {
  const theme = useAppTheme();
  const { mode } = useTheme();
  const scheme = useColorScheme();
  const isDark = mode === 'system' ? scheme === 'dark' : mode === 'dark';

  const activeTint = isDark ? theme.primary300 : theme.primary700;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarItemStyle: { height: 42 },
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: activeTint,
          height: 48,
        },
        tabBarActiveTintColor: activeTint,
        tabBarInactiveTintColor: theme.textSecondary,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: TabBarIconHome,
        }}
      />
      <Tab.Screen
        name="Scan"
        component={ScanScreen}
        options={{
          tabBarIcon: TabBarIconScanner,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: TabBarIconProfile,
        }}
      />
    </Tab.Navigator>
  );
}

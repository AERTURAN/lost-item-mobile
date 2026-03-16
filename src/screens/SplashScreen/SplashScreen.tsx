import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Animated,
  Easing,
} from 'react-native';
import * as Keychain from 'react-native-keychain';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { login } from '../../store/userSlice';
import LogoSvg from '../../assets/images/qrate-logo-svg';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { NavigationGuardContext } from '../../navigation/NavigationGuardContext';

export default function SplashScreen() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [loadingStatus, setLoadingStatus] = useState(
    'Checking authentication...',
  );

  const fadeAnim = useState(new Animated.Value(0))[0];
  const scaleAnim = useState(new Animated.Value(0.8))[0];
  const rotateAnim = useState(new Animated.Value(0))[0];
  const progressAnim = useState(new Animated.Value(0))[0];
  const guard = useContext(NavigationGuardContext);

  // App initialization screen - checks auth status and loads user data on startup
  const gradientColors = ['#0066FF', '#0052CC', '#007AFF'];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.out(Easing.back(1.5)),
      }),
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
          easing: Easing.linear,
        }),
      ),
      Animated.timing(progressAnim, {
        toValue: 100,
        duration: 3000,
        useNativeDriver: false,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start();

    const checkAuth = async () => {
      try {
        setLoadingStatus('Checking authentication...');

        const tokenCreds = await Keychain.getGenericPassword({
          service: 'com.qrate.token',
        });

        if (!tokenCreds) {
          setLoadingStatus('Redirecting to login...');
          await new Promise(resolve => setTimeout(resolve, 800));
          navigation.replace('Login');
          return;
        }

        const token = tokenCreds.password;

        setLoadingStatus('Loading user profile...');
        const userCreds = await Keychain.getGenericPassword({
          service: 'com.qrate.user',
        });

        if (userCreds) {
          try {
            const user = JSON.parse(userCreds.password);
            dispatch(login(user));
            setLoadingStatus('Profile loaded successfully...');
          } catch (e) {}
        }

        setLoadingStatus('Entering the app...');

        await new Promise(resolve => setTimeout(resolve, 800));
        if (guard?.initialNavigationDoneRef.current) {
          return;
        }
        navigation.replace('Main');
      } catch (e) {
        setLoadingStatus('Authentication failed...');
        await new Promise(resolve => setTimeout(resolve, 800));
        navigation.replace('Login');
      }
    };

    const timer = setTimeout(() => {
      checkAuth();
    }, 500);

    return () => clearTimeout(timer);
  }, [dispatch, navigation, fadeAnim, scaleAnim, rotateAnim, progressAnim]);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={{ flex: 1, backgroundColor: gradientColors[0] }}>
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, overflow: 'hidden' }}>
        <View
          style={[
            {
              position: 'absolute',
              width: 300,
              height: 300,
              borderRadius: 150,
              opacity: 0.1,
            },
            {
              backgroundColor: gradientColors[1],
              top: '20%',
              left: '10%',
            },
          ]}
        />
        <View
          style={[
            {
              position: 'absolute',
              width: 300,
              height: 300,
              borderRadius: 150,
              opacity: 0.1,
            },
            {
              backgroundColor: gradientColors[2],
              top: '60%',
              right: '15%',
            },
          ]}
        />
        <View
          style={[
            {
              position: 'absolute',
              width: 300,
              height: 300,
              borderRadius: 150,
              opacity: 0.1,
            },
            {
              backgroundColor: gradientColors[1] + '80',
              bottom: '20%',
              left: '20%',
            },
          ]}
        />
      </View>

      <Animated.View
        style={[
          {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 40,
          },
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={{ alignItems: 'center', marginBottom: 24, position: 'relative' }}>
          <Animated.View
            style={[
              {
                position: 'absolute',
                top: 0,
                width: 80,
                height: 80,
                alignItems: 'center',
                justifyContent: 'center',
              },
              {
                transform: [{ rotate: rotateInterpolate }],
              },
            ]}
          >
            <View style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 2,
              borderColor: 'rgba(255, 255, 255, 0.3)',
            }}>
              <MaterialIcons name="qr-code-scanner" size={24} color="#FFFFFF" />
            </View>
          </Animated.View>

          <LogoSvg
            width={140}
            height={100}
            backgroundColor="#FFFFFF"
            style={{
              marginTop: 20,
            }}
          />
        </View>

        <Text style={{
          fontSize: 42,
          fontWeight: '800',
          color: '#FFFFFF',
          letterSpacing: 2,
          marginBottom: 8,
          textShadowColor: 'rgba(0, 0, 0, 0.2)',
          textShadowOffset: { width: 1, height: 1 },
          textShadowRadius: 3,
        }}>QRATE</Text>
        <Text style={{
          fontSize: 16,
          color: 'rgba(255, 255, 255, 0.9)',
          marginBottom: 40,
          fontWeight: '500',
        }}>Smart QR Code Management</Text>

        <View style={{ alignItems: 'center', marginBottom: 30, width: '100%' }}>
          <Text style={{ fontSize: 16, color: '#FFFFFF', marginBottom: 16, textAlign: 'center', fontWeight: '500' }}>{loadingStatus}</Text>

          <View style={{ width: '80%', height: 4, backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 2, overflow: 'hidden' }}>
            <Animated.View
              style={[{ height: '100%', backgroundColor: '#FFFFFF', borderRadius: 2 }, { width: progressWidth }]}
            />
          </View>
        </View>

        <ActivityIndicator
          size="small"
          color="#FFFFFF"
          style={{ marginTop: 20 }}
        />

        <View style={{ position: 'absolute', bottom: 40, alignItems: 'center' }}>
          <Text style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.7)', marginBottom: 4 }}>Version 1.0.0</Text>
          <Text style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.5)' }}>© 2024 QRate Technologies</Text>
        </View>
      </Animated.View>
    </View>
  );
}

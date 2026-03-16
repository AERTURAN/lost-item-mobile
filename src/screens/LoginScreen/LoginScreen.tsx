import React, { useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useDispatch } from 'react-redux';
import { login } from '../../store/userSlice';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { requestLogin } from '../../api/auth';
import * as Keychain from 'react-native-keychain';
import { useAppTheme } from '../../theme';
import FormInput from '../../components/FormInput';
import ErrorMessage from '../../components/ErrorMessage';
import LogoSection from '../../components/LogoSection';
import FormContainer from '../../components/FormContainer';

type Props = NativeStackScreenProps<any, any>;

// User login screen - email/password authentication
export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dispatch = useDispatch();
  const theme = useAppTheme();

  // Handle login request and save token to secure storage
async function handleSignIn() {
    setError(null);
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);
    try {
      const result = await requestLogin(email, password);

      const user = result?.user ?? null;
      const token = result?.token;

      if (token) {
        try {
          await Keychain.setGenericPassword('token', token, {
            service: 'com.qrate.token',
          });
        } catch (e) {}
      }

      if (user) {
        try {
          await Keychain.setGenericPassword('user', JSON.stringify(user), {
            service: 'com.qrate.user',
          });
        } catch (e) {}
      }

      dispatch(login(user));
      navigation.replace('Main');
    } catch (e: any) {
      const msg = e?.message || 'Login failed. Please check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            flex: 1,
            paddingHorizontal: 24,
            justifyContent: 'center',
            minHeight: '100%',
          }}
        >
          <LogoSection
            primaryColor={theme.primary}
            surfaceColor={theme.surface}
            borderColor={theme.border}
            size="large"
          />

          <View style={{ alignItems: 'center', marginBottom: 40 }}>
            <Text
              style={{
                fontSize: 28,
                fontWeight: '700',
                marginBottom: 8,
                textAlign: 'center',
                color: theme.textPrimary,
              }}
            >
              Welcome Back
            </Text>
            <Text
              style={{
                fontSize: 16,
                textAlign: 'center',
                maxWidth: '80%',
                color: theme.textSecondary,
              }}
            >
              Sign in to continue to your account
            </Text>
          </View>

          <FormContainer
            backgroundColor={theme.surface}
            borderColor={theme.border}
          >
            <FormInput
              icon="email"
              placeholder="Email address"
              placeholderTextColor={theme.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
              borderColor={theme.border}
              backgroundColor={theme.background}
              color={theme.textPrimary}
            />

            <FormInput
              icon="lock"
              placeholder="Password"
              placeholderTextColor={theme.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureEntry={true}
              editable={!loading}
              borderColor={theme.border}
              backgroundColor={theme.background}
              color={theme.textPrimary}
            />

            {error && (
              <ErrorMessage
                message={error}
                errorColor={theme.error}
                backgroundColor={theme.error + '20'}
              />
            )}

            <TouchableOpacity
              onPress={() => navigation.navigate('ForgotPassword')}
              style={{ alignSelf: 'flex-end', marginBottom: 24 }}
              disabled={loading}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  color: theme.primary,
                }}
              >
                Forgot your password?
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                {
                  height: 56,
                  borderRadius: 14,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 24,
                },
                {
                  backgroundColor: theme.primary,
                  opacity: loading || !email || !password ? 0.7 : 1,
                },
              ]}
              onPress={handleSignIn}
              disabled={loading || !email || !password}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <View
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      fontSize: 16,
                      fontWeight: '600',
                    }}
                  >
                    Sign In
                  </Text>
                  <MaterialIcons
                    name="arrow-forward"
                    size={20}
                    color="#FFFFFF"
                  />
                </View>
              )}
            </TouchableOpacity>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                Don't have an account?{' '}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Register')}
                disabled={loading}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: theme.primary,
                  }}
                >
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </FormContainer>

          <View style={{ marginTop: 'auto', paddingBottom: 20 }}>
            <Text
              style={{
                fontSize: 12,
                textAlign: 'center',
                lineHeight: 18,
                color: theme.textSecondary,
              }}
            >
              By continuing, you agree to our{' '}
              <Text style={{ fontWeight: '500', color: theme.primary }}>
                Terms of Service
              </Text>{' '}
              and{' '}
              <Text style={{ fontWeight: '500', color: theme.primary }}>
                Privacy Policy
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Text,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { requestRegister } from '../../api/auth';
import { useAppTheme } from '../../theme';
import FormInput from '../../components/FormInput';
import ErrorMessage from '../../components/ErrorMessage';
import PasswordRequirements from '../../components/PasswordRequirements';
import LogoSection from '../../components/LogoSection';
import FormContainer from '../../components/FormContainer';

type Props = NativeStackScreenProps<any, any>;

// User registration screen - collects email, password, and name to create new account
export default function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const theme = useAppTheme();

  const handleRegister = async () => {
    setError(null);

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (!password) {
      setError('Password is required');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const result = await requestRegister(name.trim(), email.trim(), password);

      Alert.alert(
        'Registration Successful',
        'Your account has been created successfully! You can now sign in.',
        [
          {
            text: 'Continue to Login',
            onPress: () => navigation.navigate('Login'),
          },
        ],
      );

      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error('Registration error:', error);

      let errorMessage = 'Registration failed. Please try again.';

      if (error.message) {
        if (Array.isArray(error.message)) {
          errorMessage = error.message.join('\n');
        } else {
          errorMessage = error.message;
        }
      } else if (error.error === 'Bad Request') {
        errorMessage =
          'Invalid registration data. Please check your information.';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoToLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flex: 1, paddingHorizontal: 24, paddingVertical: 6, justifyContent: 'center', minHeight: '100%' }}>
          <TouchableOpacity
            style={{
              position: 'absolute',
              top: Platform.OS === 'ios' ? 50 : 30,
              left: 24,
              width: 44,
              height: 44,
              borderRadius: 22,
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 20,
            }}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons
              name="arrow-back"
              size={24}
              color={theme.textPrimary}
            />
          </TouchableOpacity>

          <LogoSection
            primaryColor={theme.primary}
            surfaceColor={theme.surface}
            borderColor={theme.border}
            size="medium"
          />

          <View style={{ alignItems: 'center', marginBottom: 6, marginTop: 6 }}>
            <Text style={{ fontSize: 28, fontWeight: '700', marginBottom: 8, textAlign: 'center', color: theme.textPrimary }}>
              Create Account
            </Text>
          </View>

          <FormContainer
            backgroundColor={theme.surface}
            borderColor={theme.border}
            marginBottom={30}
          >
            {error && (
              <ErrorMessage
                message={error}
                errorColor={theme.error}
                backgroundColor={theme.error + '20'}
              />
            )}

            <FormInput
              icon="person"
              placeholder="Full name"
              placeholderTextColor={theme.textSecondary}
              value={name}
              onChangeText={text => {
                setName(text);
                setError(null);
              }}
              autoCapitalize="words"
              autoCorrect={false}
              editable={!loading}
              returnKeyType="next"
              borderColor={theme.border}
              backgroundColor={theme.background}
              color={theme.textPrimary}
            />

            <FormInput
              icon="email"
              placeholder="Email address"
              placeholderTextColor={theme.textSecondary}
              value={email}
              onChangeText={text => {
                setEmail(text);
                setError(null);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
              returnKeyType="next"
              borderColor={theme.border}
              backgroundColor={theme.background}
              color={theme.textPrimary}
            />

            <FormInput
              icon="lock"
              placeholder="Password (min. 6 characters)"
              placeholderTextColor={theme.textSecondary}
              value={password}
              onChangeText={text => {
                setPassword(text);
                setError(null);
              }}
              secureEntry={true}
              editable={!loading}
              returnKeyType="next"
              borderColor={theme.border}
              backgroundColor={theme.background}
              color={theme.textPrimary}
            />

            <FormInput
              icon="lock-outline"
              placeholder="Confirm password"
              placeholderTextColor={theme.textSecondary}
              value={confirmPassword}
              onChangeText={text => {
                setConfirmPassword(text);
                setError(null);
              }}
              secureEntry={true}
              editable={!loading}
              returnKeyType="done"
              borderColor={theme.border}
              backgroundColor={theme.background}
              color={theme.textPrimary}
            />

            <PasswordRequirements
              password={password}
              confirmPassword={confirmPassword}
              primaryColor={theme.primary}
              successColor={theme.success || '#4CAF50'}
              textSecondaryColor={theme.textSecondary}
              backgroundColor={theme.background + '80'}
            />

            <TouchableOpacity
              style={[
                {
                  height: 56,
                  borderRadius: 14,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 16,
                },
                {
                  backgroundColor: theme.primary,
                  opacity:
                    loading ||
                    !name ||
                    !email ||
                    !password ||
                    !confirmPassword
                      ? 0.7
                      : 1,
                },
              ]}
              onPress={handleRegister}
              disabled={
                loading ||
                !name ||
                !email ||
                !password ||
                !confirmPassword
              }
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>Create Account</Text>
                  <MaterialIcons
                    name="person-add"
                    size={20}
                    color="#FFFFFF"
                  />
                </View>
              )}
            </TouchableOpacity>

            <Text style={{ fontSize: 12, textAlign: 'center', lineHeight: 18, marginBottom: 24, color: theme.textSecondary }}>
              By creating an account, you agree to our{' '}
              <Text style={{ fontWeight: '500', color: theme.primary }}>
                Terms of Service
              </Text>{' '}
              and{' '}
              <Text style={{ fontWeight: '500', color: theme.primary }}>
                Privacy Policy
              </Text>
            </Text>

            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                Already have an account?{' '}
              </Text>
              <TouchableOpacity
                onPress={handleGoToLogin}
                disabled={loading}
              >
                <Text style={{ fontSize: 14, fontWeight: '600', color: theme.primary }}>
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>
          </FormContainer>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { requestForgotPassword, verifyResetCode } from '../../api/auth';
import { useAppTheme } from '../../theme';
import FormInput from '../../components/FormInput';
import ErrorMessage from '../../components/ErrorMessage';
import LogoSection from '../../components/LogoSection';
import FormContainer from '../../components/FormContainer';

type Props = NativeStackScreenProps<any, any>;

// Password recovery flow - sends reset code to email and validates user identity
interface ThemeProps {
  textPrimary: string;
  textSecondary: string;
  background: string;
  surface: string;
  border: string;
  primary: string;
  error: string;
}

interface EmailInputSectionProps {
  email: string;
  setEmail: (email: string) => void;
  error: string | null;
  loading: boolean;
  onSendCode: () => Promise<void>;
  theme: ThemeProps;
}

function EmailInputSection({
  email,
  setEmail,
  error,
  loading,
  onSendCode,
  theme,
}: EmailInputSectionProps) {
  return (
    <>
      <Text style={{ fontSize: 14, textAlign: 'center', marginBottom: 32, lineHeight: 20, color: theme.textSecondary }}>
        Enter your email address and we'll send you a verification code
      </Text>

      <FormInput
        icon="email"
        placeholder="Enter your email"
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

      {error && (
        <ErrorMessage
          message={error}
          errorColor={theme.error}
          backgroundColor={theme.error + '20'}
        />
      )}

      <TouchableOpacity
        style={[
          {
            height: 56,
            borderRadius: 14,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 16,
            backgroundColor: theme.primary,
            opacity: loading || !email ? 0.7 : 1,
          },
        ]}
        onPress={onSendCode}
        disabled={loading || !email}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>Send Code</Text>
            <MaterialIcons
              name="arrow-forward"
              size={20}
              color="#FFFFFF"
            />
          </View>
        )}
      </TouchableOpacity>
    </>
  );
}

interface CodeVerificationSectionProps {
  email: string;
  code: string;
  setCode: (code: string) => void;
  error: string | null;
  loading: boolean;
  resendTimer: number;
  onVerifyCode: () => Promise<void>;
  onResendCode: () => Promise<void>;
  onChangeEmail: () => void;
  theme: ThemeProps;
}

function CodeVerificationSection({
  email,
  code,
  setCode,
  error,
  loading,
  resendTimer,
  onVerifyCode,
  onResendCode,
  onChangeEmail,
  theme,
}: CodeVerificationSectionProps) {
  return (
    <>
      <Text style={{ fontSize: 14, textAlign: 'center', marginBottom: 32, lineHeight: 20, color: theme.textSecondary }}>
        We sent a 6-digit code to {email}
      </Text>

      <View style={{ alignItems: 'center', marginBottom: 24 }}>
        <TextInput
          style={{
            width: 200,
            height: 56,
            borderRadius: 14,
            fontSize: 28,
            fontWeight: '600',
            borderWidth: 1,
            letterSpacing: 8,
            backgroundColor: theme.background,
            borderColor: theme.border,
            color: theme.textPrimary,
          }}
          placeholder="000000"
          placeholderTextColor={theme.textSecondary}
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
          editable={!loading}
          textAlign="center"
        />
      </View>

      {error && (
        <ErrorMessage
          message={error}
          errorColor={theme.error}
          backgroundColor={theme.error + '20'}
        />
      )}

      <TouchableOpacity
        style={[
          {
            height: 56,
            borderRadius: 14,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 16,
            backgroundColor: theme.primary,
            opacity: loading || code.length !== 6 ? 0.7 : 1,
          },
        ]}
        onPress={onVerifyCode}
        disabled={loading || code.length !== 6}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>Verify & Continue</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#FFFFFF" />
          </View>
        )}
      </TouchableOpacity>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 }}>
        <Text style={{ fontSize: 14, color: theme.textSecondary }}>
          Didn't receive the code?
        </Text>
        <TouchableOpacity
          onPress={onResendCode}
          disabled={loading || resendTimer > 0}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: '600',
              color: resendTimer > 0 ? theme.textSecondary : theme.primary,
              opacity: resendTimer > 0 ? 0.7 : 1,
            }}
          >
            {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          marginTop: 16,
          padding: 8,
        }}
        onPress={onChangeEmail}
        disabled={loading}
      >
        <MaterialIcons name="edit" size={16} color={theme.textSecondary} />
        <Text style={{ fontSize: 14, color: theme.textSecondary }}>
          Change email address
        </Text>
      </TouchableOpacity>
    </>
  );
}

export default function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const theme = useAppTheme();

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendTimer]);

  const validateEmailAddress = (emailAddress: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailAddress);
  };

  const handleSendCode = async () => {
    setError(null);

    if (!email) {
      setError('Email is required');
      return;
    }

    if (!validateEmailAddress(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await requestForgotPassword(email);
      setIsCodeSent(true);
      setResendTimer(60);
      Alert.alert('Success', 'Verification code sent to your email');
    } catch (e: any) {
      setError(e.message || 'Failed to send verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    setError(null);

    if (!code || code.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);
    try {
      const result = await verifyResetCode(email, code);
      navigation.navigate('ResetPassword', {
        email,
        tempToken: result.tempToken,
      });
    } catch (e: any) {
      setError(e.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendTimer > 0) return;

    setLoading(true);
    try {
      await requestForgotPassword(email);
      setResendTimer(60);
      Alert.alert('Success', 'New code sent to your email');
    } catch (e: any) {
      setError(e.message || 'Failed to resend code');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigation.goBack();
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
        <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'center', minHeight: '100%' }}>
          <LogoSection
            primaryColor={theme.primary}
            surfaceColor={theme.surface}
            borderColor={theme.border}
            size="medium"
          />

          <FormContainer
            backgroundColor={theme.surface}
            borderColor={theme.border}
          >
            <TouchableOpacity
              style={{ alignSelf: 'flex-start', marginBottom: 20 }}
              onPress={handleBackToLogin}
              disabled={loading}
            >
              <MaterialIcons
                name="arrow-back"
                size={24}
                color={theme.primary}
              />
            </TouchableOpacity>

            <Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 8, textAlign: 'center', color: theme.textPrimary }}>
              {isCodeSent ? 'Enter Verification Code' : 'Reset Your Password'}
            </Text>

            {!isCodeSent ? (
              <EmailInputSection
                email={email}
                setEmail={setEmail}
                error={error}
                loading={loading}
                onSendCode={handleSendCode}
                theme={theme}
              />
            ) : (
              <CodeVerificationSection
                email={email}
                code={code}
                setCode={setCode}
                error={error}
                loading={loading}
                resendTimer={resendTimer}
                onVerifyCode={handleVerifyCode}
                onResendCode={handleResendCode}
                onChangeEmail={() => setIsCodeSent(false)}
                theme={theme}
              />
            )}
          </FormContainer>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

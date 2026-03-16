import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { resetPassword } from '../../api/auth';
import LogoSvg from '../../assets/images/qrate-logo-svg';
import { useAppTheme } from '../../theme';

type Props = NativeStackScreenProps<any, any>;

// Password reset screen - allows user to set new password after email verification
export default function ResetPasswordScreen({ navigation, route }: Props) {
  const { tempToken } = route.params as {
    email: string;
    tempToken: string;
  };

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [success, setSuccess] = useState(false);

  const theme = useAppTheme();

  const validatePassword = (password: string) => {
    const passwordRegex = /^.{6,}$/;
    return passwordRegex.test(password);
  };

  const handleResetPassword = async () => {
    setError(null);

    if (!newPassword || !confirmPassword) {
      setError('Both password fields are required');
      return;
    }

    if (!validatePassword(newPassword)) {
      setError(
        'Password must be at least 6 characters with uppercase, lowercase, and a number',
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(tempToken, newPassword);
      setSuccess(true);
      Alert.alert('Success', 'Password has been reset successfully');

      setTimeout(() => {
        navigation.popToTop();
        navigation.navigate('Login');
      }, 2000);
    } catch (e: any) {
      setError(e.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  if (success) {
    return (
      <View
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24, backgroundColor: theme.background }}
      >
        <View
          style={{
            padding: 20,
            borderRadius: 50,
            marginBottom: 24,
            backgroundColor: theme.success + '20',
          }}
        >
          <MaterialIcons name="check-circle" size={80} color={theme.success} />
        </View>

        <Text style={{ fontSize: 28, fontWeight: '700', marginBottom: 16, textAlign: 'center', color: theme.textPrimary }}>
          Password Changed!
        </Text>

        <Text
          style={{ fontSize: 16, textAlign: 'center', marginBottom: 32, lineHeight: 24, maxWidth: '90%', color: theme.textSecondary }}
        >
          Your password has been changed successfully. Redirecting to login...
        </Text>

        <ActivityIndicator
          size="large"
          color={theme.primary}
          style={{ marginTop: 20 }}
        />
      </View>
    );
  }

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
          <View style={{ alignItems: 'center', marginBottom: 40, marginTop: 40 }}>
            <View
              style={{
                padding: 16,
                borderRadius: 20,
                borderWidth: 1,
                marginBottom: 10,
                backgroundColor: theme.surface,
                borderColor: theme.border,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
                elevation: 5,
              }}
            >
              <LogoSvg
                width={100}
                height={70}
                backgroundColor={theme.primary}
              />
            </View>
          </View>

          <View
            style={{
              borderRadius: 20,
              padding: 24,
              borderWidth: 1,
              marginBottom: 30,
              backgroundColor: theme.surface,
              borderColor: theme.border,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            <TouchableOpacity
              style={{ alignSelf: 'flex-start', marginBottom: 20 }}
              onPress={handleBack}
              disabled={loading}
            >
              <MaterialIcons
                name="arrow-back"
                size={24}
                color={theme.primary}
              />
            </TouchableOpacity>

            <Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 8, textAlign: 'center', color: theme.textPrimary }}>
              Create New Password
            </Text>

            <Text style={{ fontSize: 14, textAlign: 'center', marginBottom: 32, lineHeight: 20, color: theme.textSecondary }}>
              Your new password must be different from previous passwords
            </Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, position: 'relative' }}>
              <MaterialIcons
                name="lock"
                size={20}
                color={theme.textSecondary}
                style={{ position: 'absolute', left: 16, zIndex: 1 }}
              />
              <TextInput
                style={{
                  flex: 1,
                  height: 56,
                  borderRadius: 14,
                  paddingHorizontal: 48,
                  fontSize: 16,
                  borderWidth: 1,
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                }}
                placeholder="New password"
                placeholderTextColor={theme.textSecondary}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!isPasswordVisible}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                style={{ position: 'absolute', right: 16, padding: 8 }}
              >
                <MaterialIcons
                  name={isPasswordVisible ? 'visibility-off' : 'visibility'}
                  size={20}
                  color={theme.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, position: 'relative' }}>
              <MaterialIcons
                name="lock"
                size={20}
                color={theme.textSecondary}
                style={{ position: 'absolute', left: 16, zIndex: 1 }}
              />
              <TextInput
                style={{
                  flex: 1,
                  height: 56,
                  borderRadius: 14,
                  paddingHorizontal: 48,
                  fontSize: 16,
                  borderWidth: 1,
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                }}
                placeholder="Confirm new password"
                placeholderTextColor={theme.textSecondary}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!isConfirmPasswordVisible}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() =>
                  setIsConfirmPasswordVisible(!isConfirmPasswordVisible)
                }
                style={{ position: 'absolute', right: 16, padding: 8 }}
              >
                <MaterialIcons
                  name={
                    isConfirmPasswordVisible ? 'visibility-off' : 'visibility'
                  }
                  size={20}
                  color={theme.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View
              style={{
                padding: 16,
                borderRadius: 12,
                marginBottom: 24,
                backgroundColor: theme.surface,
              }}
            >
              <Text
                style={{ fontSize: 14, fontWeight: '600', marginBottom: 12, color: theme.textPrimary }}
              >
                Password must contain:
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <MaterialIcons
                  name={newPassword.length >= 6 ? 'check-circle' : 'circle'}
                  size={16}
                  color={
                    newPassword.length >= 6
                      ? theme.success
                      : theme.textSecondary
                  }
                />
                <Text
                  style={{
                    fontSize: 13,
                    color: theme.textSecondary,
                  }}
                >
                  At least 6 characters
                </Text>
              </View>
            </View>

            {error && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 12,
                  borderRadius: 12,
                  marginBottom: 16,
                  gap: 8,
                  backgroundColor: theme.error + '20',
                }}
              >
                <MaterialIcons
                  name="error-outline"
                  size={18}
                  color={theme.error}
                />
                <Text style={{ fontSize: 14, flex: 1, color: theme.error }}>
                  {error}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={{
                height: 56,
                borderRadius: 14,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 16,
                backgroundColor: theme.primary,
                opacity:
                  loading || !newPassword || !confirmPassword ? 0.7 : 1,
              }}
              onPress={handleResetPassword}
              disabled={loading || !newPassword || !confirmPassword}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>Reset Password</Text>
                  <MaterialIcons
                    name="arrow-forward"
                    size={20}
                    color="#FFFFFF"
                  />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

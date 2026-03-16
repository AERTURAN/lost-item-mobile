import React from 'react';
import { View } from 'react-native';
import { Text } from 'tamagui';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface PasswordRequirementsProps {
  password: string;
  confirmPassword: string;
  primaryColor: string;
  successColor: string;
  textSecondaryColor: string;
  backgroundColor: string;
}

// Real-time password validation checker - shows minimum length and matching requirements
export default function PasswordRequirements({
  password,
  confirmPassword,
  primaryColor,
  successColor,
  textSecondaryColor,
  backgroundColor,
}: PasswordRequirementsProps) {
  const hasMinLength = password.length >= 6;
  const passwordsMatch = password === confirmPassword && password.length > 0;

  return (
    <View
      style={{
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
        backgroundColor,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: '600',
          marginBottom: 8,
          color: textSecondaryColor,
        }}
      >
        Password requirements:
      </Text>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 6,
          gap: 8,
        }}
      >
        <MaterialIcons
          name={hasMinLength ? 'check-circle' : 'radio-button-unchecked'}
          size={16}
          color={hasMinLength ? successColor : textSecondaryColor}
        />
        <Text
          style={{
            fontSize: 13,
            color: hasMinLength ? successColor : textSecondaryColor,
          }}
        >
          At least 6 characters
        </Text>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 6,
          gap: 8,
        }}
      >
        <MaterialIcons
          name={passwordsMatch ? 'check-circle' : 'radio-button-unchecked'}
          size={16}
          color={passwordsMatch ? successColor : textSecondaryColor}
        />
        <Text
          style={{
            fontSize: 13,
            color: passwordsMatch ? successColor : textSecondaryColor,
          }}
        >
          Passwords match
        </Text>
      </View>
    </View>
  );
}

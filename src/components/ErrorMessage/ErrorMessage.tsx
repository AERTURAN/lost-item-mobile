import React from 'react';
import { View, Text } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface ErrorMessageProps {
  message: string;
  errorColor: string;
  backgroundColor: string;
}

// Reusable error message display component with icon and styling
export default function ErrorMessage({
  message,
  errorColor,
  backgroundColor,
}: ErrorMessageProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 16, gap: 8, backgroundColor }}>
      <MaterialIcons name="error-outline" size={18} color={errorColor} />
      <Text style={{ fontSize: 14, flex: 1, color: errorColor }}>{message}</Text>
    </View>
  );
}


import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';

interface LoadingStateProps {
  loadingText: string;
  primaryColor: string;
  textSecondaryColor: string;
}

// Loading indicator with text message - displays centered spinner during async operations
export default function LoadingState({
  loadingText,
  primaryColor,
  textSecondaryColor,
}: LoadingStateProps) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color={primaryColor} />
      <Text style={{ marginTop: 12, fontSize: 16, color: textSecondaryColor }}>
        {loadingText}
      </Text>
    </View>
  );
}


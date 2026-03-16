import React, { ReactNode } from 'react';
import { View } from 'react-native';

interface FormContainerProps {
  children: ReactNode;
  backgroundColor: string;
  borderColor: string;
  marginBottom?: number;
}

// Styled container wrapper for form sections - provides consistent card appearance and shadow
export default function FormContainer({
  children,
  backgroundColor,
  borderColor,
  marginBottom = 30,
}: FormContainerProps) {
  return (
    <View
      style={{
        borderRadius: 20,
        padding: 24,
        borderWidth: 1,
        backgroundColor,
        borderColor,
        marginBottom,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
      }}
    >
      {children}
    </View>
  );
}


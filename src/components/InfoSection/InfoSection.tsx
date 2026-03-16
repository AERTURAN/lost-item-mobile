import React from 'react';
import {
  Text,
} from 'react-native';
import { Card, YStack, XStack, Paragraph } from 'tamagui';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface InfoSectionProps {
  primaryColor: string;
  surfaceColor: string;
  borderColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
}

// Info section component - displays app information and security features with icons
export default function InfoSection({
  primaryColor,
  surfaceColor,
  borderColor,
  textPrimaryColor,
  textSecondaryColor,
}: InfoSectionProps) {
  return (
    <Card
      backgroundColor={surfaceColor}
      borderColor={borderColor}
      width="100%"
      maxWidth={350}
    >
      <Card.Header padding="$4">
        <YStack space="$3">
          <XStack alignItems="center" space="$3">
            <MaterialIcons
              name="info"
              size={20}
              color={textSecondaryColor}
            />
            <Text
              style={{ fontSize: 14, fontWeight: '500', color: textPrimaryColor }}
            >
              Information
            </Text>
          </XStack>
          <Paragraph color={textSecondaryColor} fontSize="$4">
            • This QR code will be linked to your account{'\n'}• You can
            manage it from your profile{'\n'}• Use a descriptive name for
            easy identification
          </Paragraph>
        </YStack>
      </Card.Header>
    </Card>
  );
}


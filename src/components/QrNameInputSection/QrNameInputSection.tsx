import React from 'react';
import {
  View,
  Text,
} from 'react-native';
import { Card, YStack, XStack, Input, Paragraph } from 'tamagui';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface QrNameInputSectionProps {
  qrName: string;
  setQrName: (name: string) => void;
  primaryColor: string;
  surfaceColor: string;
  borderColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  backgroundColor: string;
}

// Input field for custom QR code naming
export default function QrNameInputSection({
  qrName,
  setQrName,
  primaryColor,
  surfaceColor,
  borderColor,
  textPrimaryColor,
  textSecondaryColor,
  backgroundColor,
}: QrNameInputSectionProps) {
  return (
    <Card
      backgroundColor={surfaceColor}
      borderColor={borderColor}
      width="100%"
      maxWidth={350}
    >
      <Card.Header padding="$4">
        <YStack space="$4">
          <XStack alignItems="center" space="$3">
            <MaterialIcons
              name="drive-file-rename-outline"
              size={24}
              color={textPrimaryColor}
            />
            <Text
              style={{ fontSize: 18, fontWeight: '600', color: textPrimaryColor }}
            >
              Name Your QR Code
            </Text>
          </XStack>

          <Paragraph color={textSecondaryColor}>
            Give a descriptive name to identify this QR code
          </Paragraph>

          <YStack space="$2">
            <XStack alignItems="center" space="$2">
              <MaterialIcons
                name="title"
                size={20}
                color={textSecondaryColor}
              />
              <Text
                style={{ fontSize: 14, fontWeight: '500', color: textSecondaryColor }}
              >
                QR Code Name
              </Text>
            </XStack>
            <Input
              value={qrName}
              onChangeText={setQrName}
              placeholder="Enter QR code name"
              placeholderTextColor={textSecondaryColor}
              borderColor={borderColor}
              backgroundColor={backgroundColor}
              color={textPrimaryColor}
              fontSize="$5"
              height="$4"
              autoCapitalize="words"
              returnKeyType="done"
              autoFocus={true}
            />
          </YStack>
        </YStack>
      </Card.Header>
    </Card>
  );
}


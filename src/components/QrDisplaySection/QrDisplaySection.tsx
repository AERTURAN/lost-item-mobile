import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
} from 'react-native';
import { Card, YStack, XStack } from 'tamagui';
import QRCode from 'react-native-qrcode-svg';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface QrDisplaySectionProps {
  hash: string;
  qrValue: string;
  primaryColor: string;
  surfaceColor: string;
  borderColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
}

// Display QR code with related information
export default function QrDisplaySection({
  hash,
  qrValue,
  primaryColor,
  surfaceColor,
  borderColor,
  textPrimaryColor,
  textSecondaryColor,
}: QrDisplaySectionProps) {
  return (
    <Card
      backgroundColor={surfaceColor}
      borderColor={borderColor}
      width="100%"
      maxWidth={350}
    >
      <Card.Header padding="$4">
        <YStack space="$4" alignItems="center">
          <XStack alignItems="center" space="$3">
            <MaterialIcons
              name="qr-code-2"
              size={24}
              color={primaryColor}
            />
            <Text
              style={{ fontSize: 18, fontWeight: '600', color: textPrimaryColor }}
            >
              QR Code
            </Text>
          </XStack>

          {hash ? (
            <YStack space="$3" alignItems="center">
              <View
                style={{
                  backgroundColor: '#FFFFFF',
                  padding: 15,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: borderColor,
                }}
              >
                {qrValue ? (
                  <QRCode
                    value={qrValue}
                    size={150}
                    color="#000000"
                    backgroundColor="#FFFFFF"
                  />
                ) : (
                  <ActivityIndicator size="large" color={primaryColor} />
                )}
              </View>

              <YStack space="$1" alignItems="center">
                <Text style={{ fontSize: 12, color: textSecondaryColor }}>
                  QR Code ID:
                </Text>
                <Text
                  style={{ fontSize: 14, fontWeight: '500', maxWidth: '80%', color: textPrimaryColor }}
                  numberOfLines={1}
                  ellipsizeMode="middle"
                >
                  {hash}
                </Text>
              </YStack>
            </YStack>
          ) : (
            <YStack space="$3" alignItems="center" paddingVertical="$4">
              <MaterialIcons
                name="error-outline"
                size={48}
                color={textSecondaryColor}
              />
              <Text style={{ textAlign: 'center', color: textSecondaryColor }}>
                No QR code data available
              </Text>
            </YStack>
          )}
        </YStack>
      </Card.Header>
    </Card>
  );
}


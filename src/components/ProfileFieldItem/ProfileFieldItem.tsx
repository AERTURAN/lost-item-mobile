import React from 'react';
import { XStack, YStack, Text, Paragraph } from 'tamagui';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface ProfileFieldItemProps {
  icon: string;
  label: string;
  value: string | null | undefined;
  isPublic: boolean;
  primaryColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  successColor: string;
  borderColor: string;
}

// Profile field display component - shows user data with icon and public/private visibility badge
export default function ProfileFieldItem({
  icon,
  label,
  value,
  isPublic,
  primaryColor,
  textPrimaryColor,
  textSecondaryColor,
  successColor,
  borderColor,
}: ProfileFieldItemProps) {
  return (
    <>
      <XStack space="$3" alignItems="flex-start">
        <MaterialIcons
          name={icon}
          size={22}
          color={textSecondaryColor}
        />
        <YStack flex={1} space="$1">
          <Text
            fontSize="$5"
            color={textSecondaryColor}
            fontWeight="500"
          >
            {label}
          </Text>
          <Paragraph color={textPrimaryColor} fontSize="$6">
            {value || 'Not set'}
          </Paragraph>
          <XStack alignItems="center" space="$2" marginTop="$1">
            <MaterialIcons
              name={isPublic ? 'visibility' : 'visibility-off'}
              size={16}
              color={isPublic ? successColor : textSecondaryColor}
            />
            <Text
              fontSize="$3"
              color={isPublic ? successColor : textSecondaryColor}
            >
              {isPublic ? 'Public' : 'Private'}
            </Text>
          </XStack>
        </YStack>
      </XStack>
    </>
  );
}


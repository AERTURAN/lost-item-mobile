import React from 'react';
import { XStack, YStack, Input, Label, Switch, Text } from 'tamagui';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface EditFormFieldProps {
  icon: string;
  label: string;
  value: string | null | undefined;
  placeholder: string;
  onChangeText: (value: string) => void;
  isPublic: boolean;
  onTogglePublic: (value: boolean) => void;
  showPublicToggle?: boolean;
  multiline?: boolean;
  backgroundColor: string;
  borderColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  primaryColor: string;
  minHeight?: number;
}

// Editable profile field component - text input with public/private visibility toggle
export default function EditFormField({
  icon,
  label,
  value,
  placeholder,
  onChangeText,
  isPublic,
  onTogglePublic,
  showPublicToggle = true,
  multiline = false,
  backgroundColor,
  borderColor,
  textPrimaryColor,
  textSecondaryColor,
  primaryColor,
  minHeight,
}: EditFormFieldProps) {
  return (
    <YStack space="$3">
      <XStack alignItems="center" space="$3">
        <MaterialIcons
          name={icon}
          size={20}
          color={textSecondaryColor}
        />
        <Label
          htmlFor={label}
          fontSize="$5"
          color={textSecondaryColor}
          fontWeight="500"
        >
          {label}
        </Label>
      </XStack>
      
      <Input
        id={label}
        value={value || ''}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={textSecondaryColor}
        borderColor={borderColor}
        backgroundColor={backgroundColor}
        color={textPrimaryColor}
        fontSize="$5"
        height={multiline ? undefined : '$4'}
        minHeight={minHeight}
        multiline={multiline}
      />

      {showPublicToggle && (
        <XStack
          justifyContent="space-between"
          alignItems="center"
          marginTop="$3"
        >
          <XStack alignItems="center" space="$3">
            <MaterialIcons
              name="visibility"
              size={20}
              color={textSecondaryColor}
            />
            <Text fontSize="$5" color={textSecondaryColor}>
              Show {label.toLowerCase()} publicly
            </Text>
          </XStack>
          <Switch
            checked={isPublic}
            onCheckedChange={onTogglePublic}
            backgroundColor={isPublic ? primaryColor : borderColor}
            size="$3"
          >
            <Switch.Thumb animation="quick" />
          </Switch>
        </XStack>
      )}
    </YStack>
  );
}


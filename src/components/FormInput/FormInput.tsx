import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface FormInputProps extends TextInputProps {
  icon: string;
  label?: string;
  secureEntry?: boolean;
  onToggleSecure?: (visible: boolean) => void;
  borderColor: string;
  backgroundColor: string;
  color: string;
  placeholderTextColor: string;
  multiline?: boolean;
  minHeight?: number;
}

// Form input field with icon and password visibility toggle
export default function FormInput({
  icon,
  secureEntry = false,
  onToggleSecure,
  borderColor,
  backgroundColor,
  color,
  placeholderTextColor,
  multiline = false,
  minHeight,
  ...props
}: FormInputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleToggle = () => {
    setIsPasswordVisible(!isPasswordVisible);
    onToggleSecure?.(!isPasswordVisible);
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16, position: 'relative' }}>
      {!multiline && (
        <MaterialIcons
          name={icon}
          size={20}
          color={placeholderTextColor}
          style={{ position: 'absolute', left: 16, top: 18, zIndex: 1 }}
        />
      )}
      <TextInput
        style={[
          multiline ? {
            flex: 1,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            borderWidth: 1,
          } : {
            flex: 1,
            height: 56,
            borderRadius: 14,
            paddingHorizontal: 48,
            fontSize: 16,
            borderWidth: 1,
          },
          {
            backgroundColor,
            borderColor,
            color,
            paddingLeft: !multiline ? 48 : 16,
          },
          minHeight && { minHeight },
        ]}
        placeholderTextColor={placeholderTextColor}
        secureTextEntry={secureEntry && !isPasswordVisible}
        multiline={multiline}
        {...props}
      />
      {secureEntry && !multiline && (
        <TouchableOpacity
          onPress={handleToggle}
          style={{ position: 'absolute', right: 16, top: 18, padding: 8 }}
        >
          <MaterialIcons
            name={isPasswordVisible ? 'visibility-off' : 'visibility'}
            size={20}
            color={placeholderTextColor}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}


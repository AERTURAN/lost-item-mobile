import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
} from 'react-native';

import CountryPicker, {
  Country,
  CountryCode,
  DARK_THEME,
  DEFAULT_THEME,
} from 'react-native-country-picker-modal';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useAppTheme } from '../../theme';

interface PhoneInputProps {
  value: string;
  countryNumber: string;
  code: CountryCode;
  onChangeText: (text: string) => void;
  setCountryNumber: (text: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}

// Phone number input with country code picker
export default function PhoneInput({
  value,
  code,
  onChangeText,
  setCountryNumber,
  countryNumber,
  placeholder = 'Enter phone number',
  error,
  disabled = false,
}: PhoneInputProps) {
  const [countryCode, setCountryCode] = useState<CountryCode>(code);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const theme = useAppTheme();

  const onSelectCountry = (selectedCountry: Country) => {
    setCountryNumber(selectedCountry.callingCode[0]);
    setCountryCode(selectedCountry.cca2);
  };

  const getCallingCode = () => {
    return countryNumber || '90';
  };

  const getFlagEmoji = (countryCode: string) => {
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  };

  return (
    <View style={{ width: '100%' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 12,
            height: 56,
            borderWidth: 1,
            borderRightWidth: 0,
            borderTopLeftRadius: 14,
            borderBottomLeftRadius: 14,
            gap: 8,
            backgroundColor: theme.surface,
            borderColor: error ? theme.error : theme.border,
          }}
          onPress={() => setShowCountryPicker(true)}
          disabled={disabled}
        >
          <Text style={{ fontSize: 20, color: theme.textPrimary }}>
            {getFlagEmoji(countryCode)}
          </Text>
          <Text style={{ fontSize: 16, fontWeight: '500', color: theme.textPrimary }}>
            +{getCallingCode()}
          </Text>
          <MaterialIcons
            name="arrow-drop-down"
            size={24}
            color={theme.textSecondary}
          />
        </TouchableOpacity>

        <TextInput
          style={{
            flex: 1,
            height: 56,
            paddingHorizontal: 16,
            fontSize: 16,
            borderWidth: 1,
            borderTopRightRadius: 14,
            borderBottomRightRadius: 14,
            backgroundColor: theme.background,
            borderColor: error ? theme.error : theme.border,
            color: theme.textPrimary,
          }}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          value={value}
          onChangeText={onChangeText}
          keyboardType="phone-pad"
          editable={!disabled}
        />
      </View>

      {error && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
          <MaterialIcons name="error-outline" size={16} color={theme.error} />
          <Text style={{ fontSize: 12, color: theme.error }}>
            {error}
          </Text>
        </View>
      )}

      <CountryPicker
        countryCode={code}
        withFilter
        withFlag
        withCallingCode
        withCallingCodeButton
        withEmoji
        withAlphaFilter
        withCountryNameButton
        visible={showCountryPicker}
        onSelect={onSelectCountry}
        onClose={() => setShowCountryPicker(false)}
        theme={{
          ...(theme.background === '#0B1220' ? DARK_THEME : DEFAULT_THEME),
          backgroundColor: theme.background,
          onBackgroundTextColor: theme.textPrimary,
          filterPlaceholderTextColor: theme.textSecondary,
          primaryColor: theme.primary,
          primaryColorVariant: theme.primary700,
        }}
        containerButtonStyle={{ display: 'none' }}
      />
    </View>
  );
}


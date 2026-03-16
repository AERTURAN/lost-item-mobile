import React from 'react';
import { View } from 'react-native';
import LogoSvg from '../../assets/images/qrate-logo-svg';

interface LogoSectionProps {
  primaryColor: string;
  surfaceColor: string;
  borderColor: string;
  size?: 'large' | 'medium';
}

// Logo display component - renders app branding at top of auth screens
export default function LogoSection({
  primaryColor,
  surfaceColor,
  borderColor,
  size = 'large',
}: LogoSectionProps) {
  const isLarge = size === 'large';
  const logoWidth = isLarge ? 120 : 100;
  const logoHeight = isLarge ? 80 : 70;
  const padding = isLarge ? 20 : 16;
  const marginBottom = isLarge ? 40 : 30;

  return (
    <View style={{ alignItems: 'center', marginTop: 40, marginBottom }}>
      <View
        style={{
          borderRadius: 20,
          borderWidth: 1,
          backgroundColor: surfaceColor,
          borderColor,
          padding,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 5,
        }}
      >
        <LogoSvg
          width={logoWidth}
          height={logoHeight}
          backgroundColor={primaryColor}
        />
      </View>
    </View>
  );
}


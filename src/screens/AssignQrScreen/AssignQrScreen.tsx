import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { XStack, YStack, Button, Text } from 'tamagui';
import { useAppTheme } from '../../theme';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useRoute, useNavigation } from '@react-navigation/native';
import * as Keychain from 'react-native-keychain';
import { assignQr } from '../../api/qr';
import { BASE_URL, KEYCHAIN_SERVICE } from '../../config/constants';
import QrDisplaySection from '../../components/QrDisplaySection';
import QrNameInputSection from '../../components/QrNameInputSection';
import InfoSection from '../../components/InfoSection';
import LoadingState from '../../components/LoadingState';

interface RouteParams {
  url?: string;
  hash?: string;
}
// Assign scanned QR code to user account with custom name
const AssignQr = () => {
  const theme = useAppTheme();
  const route = useRoute();
  const navigation = useNavigation();
  const [qrName, setQrName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [qrValue, setQrValue] = useState('');
  const [hash, setHash] = useState('');
  const [isQrAvailable, setIsQrAvailable] = useState(true);
  const state = navigation.getState();

  useEffect(() => {
    const checkQrAvailability = async () => {
      const params = route.params as RouteParams;
      let currentHash = '';

      if (params?.url) {
        const urlParts = params.url.split('/');
        const hashFromUrl = urlParts[urlParts.length - 1];
        currentHash = hashFromUrl;
        setHash(hashFromUrl);
        setQrValue(params.url);
      } else if (params?.hash) {
        currentHash = params.hash;
        setHash(params.hash);
        setQrValue(`${BASE_URL}/qr-codes/${params.hash}`);
      }

      if (!currentHash) {
        setIsChecking(false);
        return;
      }

      try {
        const creds = await Keychain.getGenericPassword({
          service: KEYCHAIN_SERVICE.TOKEN,
        });

        if (!creds?.password) {
          setIsChecking(false);
          return;
        }

        setIsChecking(false);
      } catch (error) {
        setIsChecking(false);
      }
    };

    checkQrAvailability();

    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ marginLeft: 15 }}
        >
          <MaterialIcons
            name="arrow-back"
            size={24}
            color={theme.textPrimary}
          />
        </TouchableOpacity>
      ),
    });
  }, [route.params]);

  const handleAssign = async () => {
    if (!qrName.trim()) {
      Alert.alert('Error', 'Please enter a name for the QR code');
      return;
    }

    if (!hash) {
      Alert.alert('Error', 'QR code data is missing');
      return;
    }

    setIsLoading(true);

    try {
      const creds = await Keychain.getGenericPassword({
        service: KEYCHAIN_SERVICE.TOKEN,
      });

      if (!creds || !creds.password) {
        Alert.alert('Error', 'Please login again');
        setIsLoading(false);
        return;
      }

      const authToken = creds.password;
      await assignQr(authToken, hash, qrName.trim());

      Alert.alert(
        'Success',
        `QR code "${qrName}" has been assigned to your account`,
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [{ name: 'Main' }],
              });
            },
          },
        ],
      );
    } catch (error: any) {
      if (
        error.message?.includes('404') ||
        error.message?.includes('QR code not found') ||
        error.message?.includes('in use')
      ) {
        setIsQrAvailable(false);
      } else {
        Alert.alert(
          'Error',
          error.message || 'Failed to assign QR code to your account',
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isQrAvailable) {
    return <QrNotAvailableView theme={theme} navigation={navigation} />;
  }

  if (isChecking) {
    return (
      <LoadingState
        loadingText="Checking QR code..."
        primaryColor={theme.primary}
        textSecondaryColor={theme.textSecondary}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: 20,
          justifyContent: 'center',
        }}
        keyboardShouldPersistTaps="handled"
      >
        <YStack space="$6" alignItems="center">
          <YStack space="$2" alignItems="center" width="100%">
            <Text
              style={{
                fontSize: 24,
                fontWeight: '600',
                color: theme.textPrimary,
              }}
            >
              Assign QR Code
            </Text>
            <Text style={{ color: theme.textSecondary, textAlign: 'center' }}>
              Link this QR code to your account
            </Text>
          </YStack>

          <QrDisplaySection
            hash={hash}
            qrValue={qrValue}
            primaryColor={theme.primary}
            surfaceColor={theme.surface}
            borderColor={theme.border}
            textPrimaryColor={theme.textPrimary}
            textSecondaryColor={theme.textSecondary}
          />

          <QrNameInputSection
            qrName={qrName}
            setQrName={setQrName}
            primaryColor={theme.primary}
            surfaceColor={theme.surface}
            borderColor={theme.border}
            textPrimaryColor={theme.textPrimary}
            textSecondaryColor={theme.textSecondary}
            backgroundColor={theme.background}
          />

          <InfoSection
            primaryColor={theme.primary}
            surfaceColor={theme.surface}
            borderColor={theme.border}
            textPrimaryColor={theme.textPrimary}
            textSecondaryColor={theme.textSecondary}
          />

          <XStack space="$3" width="100%" maxWidth={350}>
            <Button
              onPress={() => {
                const previousRouteName = state.routes[state.index - 1]?.name;
                if (navigation.canGoBack() && previousRouteName !== 'Splash') {
                  navigation.goBack();
                } else {
                  navigation.replace('Main');
                }
              }}
              backgroundColor="transparent"
              borderColor={theme.border}
              borderWidth={1}
              color={theme.textPrimary}
              flex={1}
              size="$4"
              icon={
                <MaterialIcons
                  name="close"
                  size={18}
                  color={theme.textPrimary}
                />
              }
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onPress={handleAssign}
              backgroundColor={theme.primary}
              color="#FFFFFF"
              disabled={isLoading || !qrName.trim() || !hash}
              flex={1}
              size="$4"
              icon={
                isLoading ? (
                  () => <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <MaterialIcons name="check" size={18} color="#FFFFFF" />
                )
              }
            >
              {isLoading ? 'Assigning...' : 'Assign QR'}
            </Button>
          </XStack>
        </YStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

interface QrNotAvailableViewProps {
  theme: any;
  navigation: any;
}

function QrNotAvailableView({ theme, navigation }: QrNotAvailableViewProps) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      }}
    >
      <YStack space="$4" alignItems="center" maxWidth={400}>
        <MaterialIcons name="error-outline" size={64} color={theme.error} />
        <Text
          style={{
            fontSize: 20,
            fontWeight: '600',
            color: theme.textPrimary,
            textAlign: 'center',
          }}
        >
          QR Code Not Available
        </Text>
        <Text
          style={{
            color: theme.textSecondary,
            textAlign: 'center',
          }}
        >
          This QR code is either not found or already assigned to a user.
        </Text>
        <Button
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.replace('Main');
            }
          }}
          backgroundColor={theme.primary}
          color="#FFFFFF"
          marginTop="$3"
          icon={<MaterialIcons name="arrow-back" size={18} color="#FFFFFF" />}
        >
          Back to previous screen
        </Button>
      </YStack>
    </View>
  );
}

export default AssignQr;

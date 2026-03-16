import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import store, { RootState } from '../../store/store';
import { fetchMyQrs, releaseQr } from '../../api/qr';
import * as Keychain from 'react-native-keychain';
import { useAppTheme } from '../../theme';
import { Button, XStack, YStack, Card, Paragraph } from 'tamagui';
import { useNavigation, useRoute } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import QrCard from '../../components/QrCard';
import LoadingState from '../../components/LoadingState';

// Main screen displaying user's assigned QR codes
export default function HomeScreen() {
  const theme = useAppTheme();
  const user = useSelector((s: RootState) => s.user.user) as Record<
    string,
    any
  > | null;

  const token =
    (user && (user.accessToken || user.token || user?.auth?.accessToken)) ||
    null;

  const [qrs, setQrs] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toggleTheme, mode } = useAppTheme();
  const navigation = useNavigation();
  const route = useRoute();

  const fetchQrs = useCallback(async () => {
    let authToken: string | null = token as string | null;
    if (!authToken) {
      try {
        const creds = await Keychain.getGenericPassword({
          service: 'com.qrate.token',
        });
        if (creds) authToken = creds.password;
      } catch (e) {}
    }

    if (!authToken) {
      setError('No access token found');
      return;
    }

    try {
      setError(null);
      setLoading(true);
      const data = await fetchMyQrs(authToken);
      const normalized = Array.isArray(data)
        ? data.map((d: any) => ({
            ...d,
            enabled: d.status === 'assigned',
            name: d.qrName || d.name || 'Unnamed QR',
          }))
        : [];
      setQrs(normalized);
    } catch (e: any) {
      setError(e?.message || 'Failed to load QR codes');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchQrs();
  }, [fetchQrs]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchQrs();
    setRefreshing(false);
  };

  const handleRelease = async (hash: string, name: string) => {
    Alert.alert(
      'Release QR Code',
      `Are you sure you want to release "${name}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Release',
          style: 'destructive',
          onPress: async () => {
            let authToken: string | null = token as string | null;
            if (!authToken) {
              try {
                const creds = await Keychain.getGenericPassword({
                  service: 'com.qrate.token',
                });
                if (creds) authToken = creds.password;
              } catch (e) {}
            }
            if (!authToken) {
              setError('No access token found');
              return;
            }

            try {
              await releaseQr(authToken, hash);
              setQrs(prev =>
                prev.filter(q => q.hash !== hash && q._id !== hash),
              );
            } catch (e: any) {
              Alert.alert('Error', e?.message || 'Failed to release QR');
            }
          },
        },
      ],
    );
  };

  const handleQrPress = (item: any) => {
    Alert.alert(
      item.name || 'QR Code',
      `ID: ${item.hash || item._id}\nStatus: ${item.status || 'unknown'}`,
      [{ text: 'OK', style: 'default' }],
    );
  };

  const handleAddQr = () => {
    navigation.navigate('Scan');
  };

  useEffect(() => {
    fetchQrs();
  }, [route.params?.refresh]);

  const renderEmptyState = () => (
    <Card
      backgroundColor={theme.surface}
      borderColor={theme.border}
      marginTop="$4"
    >
      <Card.Header padding="$4">
        <YStack space="$3" alignItems="center">
          <MaterialIcons name="qr-code" size={60} color={theme.textSecondary} />
          <Text
            style={{
              fontSize: 18,
              fontWeight: '600',
              marginBottom: 8,
              color: theme.textPrimary,
            }}
          >
            No QR Codes Yet
          </Text>
          <Paragraph color={theme.textSecondary} textAlign="center">
            You haven't assigned any QR codes to your account yet.
          </Paragraph>
          <Button
            onPress={handleAddQr}
            backgroundColor={theme.primary}
            color="#FFFFFF"
            marginTop="$3"
            icon={<MaterialIcons name="add" size={18} color="#FFFFFF" />}
          >
            Add QR Code
          </Button>
        </YStack>
      </Card.Header>
    </Card>
  );

  const renderErrorState = () => (
    <Card backgroundColor={theme.surface} borderColor={theme.border}>
      <Card.Header padding="$4">
        <YStack space="$3" alignItems="center">
          <MaterialIcons name="error-outline" size={48} color={theme.error} />
          <Text
            style={{
              fontSize: 16,
              textAlign: 'center',
              marginBottom: 16,
              color: theme.textPrimary,
            }}
          >
            {error}
          </Text>
          <Button
            onPress={fetchQrs}
            backgroundColor={theme.primary}
            color="#FFFFFF"
            icon={<MaterialIcons name="refresh" size={18} color="#FFFFFF" />}
          >
            Try Again
          </Button>
        </YStack>
      </Card.Header>
    </Card>
  );

  const renderLoadingState = () => (
    <YStack flex={1} justifyContent="center" alignItems="center">
      <ActivityIndicator size="large" color={theme.primary} />
      <Text style={{ marginTop: 12, fontSize: 16, color: theme.textSecondary }}>
        Loading QR codes...
      </Text>
    </YStack>
  );

  const renderHeader = () => (
    <XStack
      justifyContent="space-between"
      alignItems="center"
      marginBottom="$4"
    >
      <YStack>
        <Text
          style={{
            fontSize: 24,
            fontWeight: '700',
            marginBottom: 4,
            color: theme.textPrimary,
          }}
        >
          My QR Codes
        </Text>
        <Paragraph color={theme.textSecondary}>
          {qrs.length} QR code{qrs.length !== 1 ? 's' : ''} assigned to you
        </Paragraph>
      </YStack>
    </XStack>
  );

  const renderContent = () => {
    if (loading && qrs.length === 0) {
      return renderLoadingState();
    }

    if (error) {
      return renderErrorState();
    }

    if (qrs.length === 0) {
      return renderEmptyState();
    }

    return (
      <FlatList
        data={qrs}
        keyExtractor={(i, idx) => String(i._id ?? i.hash ?? idx)}
        renderItem={({ item }) => (
          <QrCard
            item={item}
            onRelease={() => handleRelease(item.hash || item._id, item.name)}
            onPress={() => handleQrPress(item)}
          />
        )}
        numColumns={2}
        columnWrapperStyle={{
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text
            style={{
              fontSize: 14,
              marginBottom: 12,
              textAlign: 'center',
              color: theme.textSecondary,
            }}
          >
            Tap on a QR code to view details
          </Text>
        }
      />
    );
  };

  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 20,
        backgroundColor: theme.background,
      }}
    >
      {renderHeader()}
      {renderContent()}
    </View>
  );
}

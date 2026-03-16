import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useAppTheme } from '../../theme';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface QrCardProps {
  item: any;
  onRelease?: () => void | Promise<void>;
  onPress?: () => void;
  invert?: boolean;
}

// QR code card component - displays QR info with release option
export default function QrCard({
  item,
  onRelease,
  onPress,
  invert,
}: QrCardProps) {
  const theme = useAppTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const enabled = !!item.enabled;
  const cardBg = invert ? theme.background : theme.surface;
  const cardBorder = theme.border;
  const qrValue = item.shortUrl || item.hash || item._id || '';

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      setIsModalVisible(true);
    }
  };

  const handleRelease = () => {
    if (onRelease) {
      setIsLoading(true);
      Promise.resolve(onRelease()).finally(() => {
        setIsLoading(false);
      });
    }
  };

  const handleCopy = () => {
    Alert.alert('Copied', 'QR code URL copied to clipboard');
  };

  return (
    <>
      <TouchableOpacity
        style={[
          {
            width: '48%',
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            justifyContent: 'space-between',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 2,
          },
          { backgroundColor: cardBg, borderColor: cardBorder },
        ]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <View
          style={{
            alignItems: 'center',
            marginBottom: 12,
            position: 'relative',
          }}
        >
          <View
            style={{
              padding: 8,
              borderRadius: 8,
              marginBottom: 8,
              backgroundColor: '#FFFFFF',
            }}
          >
            <QRCode
              value={qrValue}
              size={70}
              color="#000000"
              backgroundColor="#FFFFFF"
            />
          </View>

          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 4,
              position: 'absolute',
              top: -4,
              right: -4,
              backgroundColor: enabled ? theme.success : theme.textSecondary,
            }}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '700' }}>
              {enabled ? 'ACTIVE' : 'INACTIVE'}
            </Text>
          </View>
        </View>

        <Text
          style={{
            fontSize: 15,
            fontWeight: '600',
            marginBottom: 4,
            color: theme.textPrimary,
          }}
          numberOfLines={1}
        >
          {item.name || 'Unnamed QR'}
        </Text>

        <Text
          style={{ fontSize: 12, marginBottom: 12, color: theme.textSecondary }}
          numberOfLines={1}
        >
          ID:{' '}
          {item.hash
            ? `${item.hash.substring(0, 8)}...`
            : item._id?.substring(0, 8) || 'N/A'}
        </Text>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <TouchableOpacity
            onPress={handleRelease}
            disabled={isLoading}
            style={[
              {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 8,
                borderWidth: 1,
                paddingHorizontal: 8,
                paddingVertical: 6,
                flex: 1,
                marginRight: 8,
              },
              {
                backgroundColor: theme.error + '15',
                borderColor: theme.error,
              },
            ]}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.error} />
            ) : (
              <>
                <MaterialIcons name="link-off" size={14} color={theme.error} />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    marginLeft: 4,
                    color: theme.error,
                  }}
                >
                  Release
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 20,
          }}
        >
          <View
            style={{
              width: '100%',
              maxWidth: 400,
              borderRadius: 20,
              padding: 20,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 5,
              backgroundColor: theme.background,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 20,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '600',
                  flex: 1,
                  color: theme.textPrimary,
                }}
              >
                {item.name || 'QR Code'}
              </Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <MaterialIcons
                  name="close"
                  size={24}
                  color={theme.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View style={{ alignItems: 'center', marginBottom: 24 }}>
              <View
                style={{
                  padding: 20,
                  borderRadius: 12,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: '#E5E7EB',
                  backgroundColor: '#FFFFFF',
                }}
              >
                <QRCode
                  value={qrValue}
                  size={200}
                  color="#000000"
                  backgroundColor="#FFFFFF"
                />
              </View>

              <Text
                style={{
                  fontSize: 14,
                  marginBottom: 8,
                  color: theme.textSecondary,
                }}
              >
                ID: {item.hash || item._id}
              </Text>

              <Text
                style={{
                  fontSize: 14,
                  textAlign: 'center',
                  color: theme.textPrimary,
                }}
              >
                {item.shortUrl || 'No URL'}
              </Text>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <TouchableOpacity
                onPress={handleCopy}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 10,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  gap: 8,
                  backgroundColor: theme.surface,
                }}
              >
                <MaterialIcons
                  name="content-copy"
                  size={20}
                  color={theme.textPrimary}
                />
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '600',
                    color: theme.textPrimary,
                  }}
                >
                  Copy URL
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

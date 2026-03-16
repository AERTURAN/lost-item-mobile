import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  LayoutChangeEvent,
  TouchableOpacity,
  Modal,
} from 'react-native';
import {
  Camera,
  useCodeScanner,
  CameraPermissionStatus,
  useCameraDevice,
} from 'react-native-vision-camera';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useAppTheme } from '../../theme';
import { BASE_URL, DEBOUNCE } from '../../config/constants';

interface ScannedDataInfo {
  value: string;
  isValid: boolean;
  hash: string | null;
}

// QR code scanner - camera view with overlay validation
export default function ScanScreen() {
  const theme = useAppTheme();
  const device = useCameraDevice('back');
  const navigation = useNavigation();

  const [permission, setPermission] =
    useState<CameraPermissionStatus>('not-determined');

  const [cameraLayout, setCameraLayout] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const [scannedDataInfo, setScannedDataInfo] =
    useState<ScannedDataInfo | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isProcessing, _setIsProcessing] = useState(false);

  const OVERLAY_RATIO = 0.7;

  const overlayLayoutRef = useRef<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  const [lastScannedAt, setLastScannedAt] = useState<number>(0);

  useEffect(() => {
    const requestPermission = async () => {
      const status = await Camera.requestCameraPermission();
      setPermission(status);
    };

    requestPermission();
  }, []);

  const validateQrUrl = (url: string): boolean => {
    const qrUrlPattern = new RegExp(`^${BASE_URL}/qr-codes/[a-zA-Z0-9_-]+$`);
    return qrUrlPattern.test(url);
  };

  const extractHashFromUrl = (url: string): string | null => {
    if (!validateQrUrl(url)) return null;
    const parts = url.split('/');
    return parts[parts.length - 1];
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: codes => {
      const now = Date.now();
      if (now - lastScannedAt < DEBOUNCE.QR_SCAN) return;

      if (!codes || codes.length === 0) return;

      for (const c of codes) {
        try {
          const bb =
            (c as any).boundingBox || (c as any).bounds || (c as any).frame;
          let centerX: number | null = null;
          let centerY: number | null = null;

          if (bb) {
            if (Array.isArray(bb) && bb.length >= 4) {
              const [x, y, w, h] = bb;
              centerX = x + w / 2;
              centerY = y + h / 2;
            } else if ('x' in bb && 'y' in bb) {
              const x = bb.x as number;
              const y = bb.y as number;
              const w = (bb.width ?? bb.w ?? 0) as number;
              const h = (bb.height ?? bb.h ?? 0) as number;
              centerX = x + w / 2;
              centerY = y + h / 2;
            }
          }

          if (centerX == null || centerY == null) {
            continue;
          }

          let normX = centerX;
          let normY = centerY;
          if (centerX > 1 || centerY > 1) {
            if (cameraLayout) {
              normX = centerX / cameraLayout.width;
              normY = centerY / cameraLayout.height;
            } else {
              continue;
            }
          }

          const overlay = overlayLayoutRef.current;
          let inside = false;
          if (overlay && cameraLayout) {
            const ox = overlay.left / cameraLayout.width;
            const oy = overlay.top / cameraLayout.height;
            const ow = overlay.width / cameraLayout.width;
            const oh = overlay.height / cameraLayout.height;
            if (
              normX >= ox &&
              normX <= ox + ow &&
              normY >= oy &&
              normY <= oy + oh
            ) {
              inside = true;
            }
          } else {
            const half = OVERLAY_RATIO / 2;
            if (
              normX >= 0.5 - half &&
              normX <= 0.5 + half &&
              normY >= 0.5 - half &&
              normY <= 0.5 + half
            ) {
              inside = true;
            }
          }

          if (inside) {
            const qrValue =
              (c as any).value ?? String((c as any).rawValue ?? '');

            const isValid = validateQrUrl(qrValue);
            const hash = isValid ? extractHashFromUrl(qrValue) : null;

            setScannedDataInfo({
              value: qrValue,
              isValid: isValid,
              hash: hash,
            });
            setShowConfirmModal(true);
            setLastScannedAt(now);
            break;
          }
        } catch (_e) {
          continue;
        }
      }
    },
  });

  const handleConfirm = () => {
    if (!scannedDataInfo?.isValid || !scannedDataInfo?.hash) return;

    navigation.navigate('AssignQr', {
      url: scannedDataInfo.value,
      hash: scannedDataInfo.hash,
    });

    setShowConfirmModal(false);
    setScannedDataInfo(null);
  };

  const handleCancel = () => {
    setShowConfirmModal(false);
    setScannedDataInfo(null);
  };

  const onCameraLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setCameraLayout({ width, height });
    const size = Math.min(width, height) * OVERLAY_RATIO;
    const left = (width - size) / 2;
    const top = (height - size) / 2;
    overlayLayoutRef.current = { left, top, width: size, height: size };
  };

  const isQRValid = scannedDataInfo?.isValid;
  const qrHash = scannedDataInfo?.hash;
  const qrValue = scannedDataInfo?.value;

  if (permission === 'not-determined') {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={{ color: theme.textPrimary, marginTop: 12 }}>
          Requesting camera permission...
        </Text>
      </View>
    );
  }

  if (permission === 'denied') {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.background,
        }}
      >
        <MaterialIcons name="camera-off" size={64} color={theme.error} />
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            marginTop: 16,
            marginBottom: 8,
            color: theme.textPrimary,
          }}
        >
          Camera permission denied
        </Text>
        <Text
          style={{
            fontSize: 14,
            textAlign: 'center',
            paddingHorizontal: 40,
            color: theme.textSecondary,
          }}
        >
          Please enable camera access in settings
        </Text>
      </View>
    );
  }

  if (device == null) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.background,
        }}
      >
        <MaterialIcons
          name="camera-alt"
          size={64}
          color={theme.textSecondary}
        />
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            marginTop: 16,
            marginBottom: 8,
            color: theme.textPrimary,
          }}
        >
          No camera device found
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000000' }}>
      <View style={{ flex: 1, position: 'relative' }} onLayout={onCameraLayout}>
        <Camera
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          device={device}
          isActive={!showConfirmModal}
          codeScanner={codeScanner}
        />

        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            flexDirection: 'row',
            flexWrap: 'wrap',
          }}
        >
          <View
            style={{
              width: '100%',
              height: '20%',
              backgroundColor: 'rgba(0,0,0,0.6)',
            }}
          />

          <View
            style={{
              width: '15%',
              height: '60%',
              backgroundColor: 'rgba(0,0,0,0.6)',
            }}
          />

          <View
            style={{
              width: '70%',
              height: '60%',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: '90%',
                aspectRatio: 1,
                position: 'relative',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.3)',
                borderRadius: 4,
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  width: 24,
                  height: 24,
                  borderColor: '#FFFFFF',
                  top: -1,
                  left: -1,
                  borderTopWidth: 3,
                  borderLeftWidth: 3,
                  borderTopLeftRadius: 8,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  width: 24,
                  height: 24,
                  borderColor: '#FFFFFF',
                  top: -1,
                  right: -1,
                  borderTopWidth: 3,
                  borderRightWidth: 3,
                  borderTopRightRadius: 8,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  width: 24,
                  height: 24,
                  borderColor: '#FFFFFF',
                  bottom: -1,
                  left: -1,
                  borderBottomWidth: 3,
                  borderLeftWidth: 3,
                  borderBottomLeftRadius: 8,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  width: 24,
                  height: 24,
                  borderColor: '#FFFFFF',
                  bottom: -1,
                  right: -1,
                  borderBottomWidth: 3,
                  borderRightWidth: 3,
                  borderBottomRightRadius: 8,
                }}
              />
            </View>

            <Text
              style={{
                marginTop: 20,
                fontSize: 14,
                fontWeight: '500',
                textAlign: 'center',
                color: '#FFFFFF',
              }}
            >
              Align QR code within the frame
            </Text>
          </View>

          <View
            style={{
              width: '15%',
              height: '60%',
              backgroundColor: 'rgba(0,0,0,0.6)',
            }}
          />

          <View
            style={{
              width: '100%',
              height: '20%',
              backgroundColor: 'rgba(0,0,0,0.6)',
            }}
          />
        </View>

        <View
          style={{
            position: 'absolute',
            top: 60,
            left: 0,
            right: 0,
            alignItems: 'center',
            paddingHorizontal: 20,
          }}
        >
          <Text
            style={{
              fontSize: 24,
              fontWeight: '700',
              marginBottom: 4,
              color: '#FFFFFF',
            }}
          >
            Scan QR Code
          </Text>
          <Text
            style={{
              fontSize: 14,
              textAlign: 'center',
              color: 'rgba(255,255,255,0.8)',
            }}
          >
            Position QR code inside the frame
          </Text>
        </View>
      </View>

      <Modal
        visible={showConfirmModal}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCancel}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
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
              padding: 24,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 5,
              backgroundColor: theme.background,
            }}
          >
            <View style={{ alignItems: 'center', marginBottom: 24 }}>
              {isQRValid ? (
                <MaterialIcons
                  name="qr-code-scanner"
                  size={32}
                  color={theme.primary}
                />
              ) : (
                <MaterialIcons
                  name="error-outline"
                  size={32}
                  color={theme.error}
                />
              )}
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: '700',
                  marginTop: 12,
                  color: theme.textPrimary,
                }}
              >
                {isQRValid ? 'QR Code Scanned' : 'Invalid QR Code'}
              </Text>
            </View>

            <View style={{ marginBottom: 24 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  marginBottom: 8,
                  color: theme.textSecondary,
                }}
              >
                QR Code URL:
              </Text>
              <View
                style={{
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: 'rgba(0,0,0,0.1)',
                  backgroundColor: theme.surface,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '500',
                    color: theme.textPrimary,
                  }}
                  numberOfLines={2}
                  ellipsizeMode="middle"
                >
                  {qrValue}
                </Text>
              </View>

              <View style={{ marginTop: 8 }}>
                {isQRValid ? (
                  <>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <MaterialIcons
                        name="verified"
                        size={18}
                        color={theme.success}
                      />
                      <Text
                        style={{
                          fontSize: 14,
                          marginLeft: 8,
                          flex: 1,
                          color: theme.success,
                        }}
                      >
                        Valid QR code detected
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <MaterialIcons
                        name="fingerprint"
                        size={18}
                        color={theme.textSecondary}
                      />
                      <Text
                        style={{
                          fontSize: 14,
                          marginLeft: 8,
                          flex: 1,
                          color: theme.textSecondary,
                        }}
                      >
                        Hash: {qrHash?.substring(0, 12)}...
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <MaterialIcons
                        name="info"
                        size={18}
                        color={theme.textSecondary}
                      />
                      <Text
                        style={{
                          fontSize: 14,
                          marginLeft: 8,
                          flex: 1,
                          color: theme.textSecondary,
                        }}
                      >
                        This QR code can be assigned to your account
                      </Text>
                    </View>
                  </>
                ) : (
                  <>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <MaterialIcons
                        name="error-outline"
                        size={18}
                        color={theme.error}
                      />
                      <Text
                        style={{
                          fontSize: 14,
                          marginLeft: 8,
                          flex: 1,
                          color: theme.error,
                        }}
                      >
                        Invalid QR code format
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <MaterialIcons
                        name="warning"
                        size={18}
                        color={theme.warning}
                      />
                      <Text
                        style={{
                          fontSize: 14,
                          marginLeft: 8,
                          flex: 1,
                          color: theme.warning,
                        }}
                      >
                        This QR code is not valid for this application
                      </Text>
                    </View>
                  </>
                )}
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <TouchableOpacity
                onPress={handleCancel}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 12,
                  paddingVertical: 14,
                  gap: 8,
                  borderWidth: 1,
                  flex: 1,
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                }}
              >
                <MaterialIcons
                  name="close"
                  size={20}
                  color={theme.textPrimary}
                />
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '600',
                    color: theme.textPrimary,
                  }}
                >
                  {isQRValid ? 'Cancel' : 'Close'}
                </Text>
              </TouchableOpacity>

              {isQRValid && (
                <TouchableOpacity
                  onPress={handleConfirm}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 12,
                    paddingVertical: 14,
                    gap: 8,
                    backgroundColor: theme.primary,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 3,
                    flex: 1,
                  }}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <MaterialIcons name="check" size={20} color="#FFFFFF" />
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: '600',
                          color: '#FFFFFF',
                        }}
                      >
                        Assign QR
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

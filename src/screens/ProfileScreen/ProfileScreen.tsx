import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Card,
  Paragraph,
  Separator,
  XStack,
  YStack,
  Button,
  Label,
  Switch,
  Text,
} from 'tamagui';
import * as Keychain from 'react-native-keychain';
import { useAppTheme, useTheme } from '../../theme';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  fetchUserProfile,
  updateUserProfile,
  Profile,
} from '../../api/profile';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { logout } from '../../store/userSlice';
import PhoneInput from '../../components/PhoneInput';
import {
  parsePhoneNumberFromString,
  getCountryCallingCode,
} from 'libphonenumber-js';
import metadata from 'libphonenumber-js/metadata.min.json';
import ProfileFieldItem from '../../components/ProfileFieldItem';
import EditFormField from '../../components/EditFormField';
import LoadingState from '../../components/LoadingState';

interface EditableProfile extends Profile {
  id?: string;
}

const initialProfile: EditableProfile = {
  name: '',
  email: '',
  phone: null,
  address: null,
  publicProfile: {
    showName: true,
    showPhone: false,
    showAddress: false,
  },
  createdAt: '',
};

// User profile - view/edit personal info and visibility settings
const ProfileScreen = () => {
  const theme = useAppTheme();
  const [profile, setProfile] = useState<EditableProfile>(initialProfile);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [tempProfile, setTempProfile] =
    useState<EditableProfile>(initialProfile);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { toggleTheme, mode } = useTheme();
  const [countryNumber, setCountryNumber] = useState<string>('90');
  const [splitedPhone, setSplitedPhone] = useState({
    country: '',
    countryCallingCode: '',
    number: '',
    nationalNumber: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  // Fetch user profile from API using stored token
const loadProfile = async () => {
    try {
      setIsLoading(true);

      const creds = await Keychain.getGenericPassword({
        service: 'com.qrate.token',
      });

      if (!creds || !creds.password) {
        Alert.alert('Error', 'Please login again');
        return;
      }

      const authToken = creds.password;

      const profileData = await fetchUserProfile(authToken);

      if (profileData) {
        if (profileData.phone) {
          setSplitedPhone(parsePhoneNumberFromString(profileData.phone));
          const countryCallingCode = parsePhoneNumberFromString(
            profileData.phone,
          )?.countryCallingCode;
          setCountryNumber(countryCallingCode);
        }
        setProfile(profileData);
        setTempProfile({
          ...profileData,
          phone: splitedPhone.nationalNumber,
        });
      } else {
        Alert.alert('Error', 'Failed to load profile');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditPress = () => {
    setTempProfile({ ...profile, phone: splitedPhone.nationalNumber });
    setIsEditModalVisible(true);
  };

  const handleSavePress = async () => {
    setIsSaving(true);

    try {
      const creds = await Keychain.getGenericPassword({
        service: 'com.qrate.token',
      });

      if (!creds || !creds.password) {
        Alert.alert('Error', 'Please login again');
        setIsSaving(false);
        return;
      }

      const authToken = creds.password;

      const updatedProfile = await updateUserProfile(
        authToken,
        profile,
        tempProfile,
        countryNumber,
      );

      if (updatedProfile) {
        if (updatedProfile.phone) {
          setSplitedPhone(parsePhoneNumberFromString(updatedProfile.phone));
        }
        setProfile(updatedProfile);
        setIsEditModalVisible(false);
        Alert.alert('Success', 'Profile updated successfully');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelPress = () => {
    setIsEditModalVisible(false);
    setTempProfile({ ...profile, phone: splitedPhone.nationalNumber });
  };

  const updateTempField = (field: keyof EditableProfile, value: any) => {
    setTempProfile(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const updatePublicProfile = (
    field: keyof typeof tempProfile.publicProfile,
    value: boolean,
  ) => {
    setTempProfile(prev => ({
      ...prev,
      publicProfile: {
        ...prev.publicProfile,
        [field]: value,
      },
    }));
  };

  // Clear auth token and log user out
const handleLogout = async () => {
    try {
      Alert.alert('Logout', 'Are you sure you want to logout?', [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          onPress: async () => {
            try {
              await Keychain.resetGenericPassword({
                service: 'com.qrate.token',
              });

              dispatch(logout());

              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout');
            }
          },
          style: 'destructive',
        },
      ]);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };
  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not available';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <LoadingState
        loadingText="Loading profile..."
        primaryColor={theme.primary}
        textSecondaryColor={theme.textSecondary}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={{
          flex: 1,
          backgroundColor: theme.background,
        }}
        contentContainerStyle={{ padding: 20 }}
        refreshControl={undefined}
      >
        <YStack space="$4">
          <Card backgroundColor={theme.surface} borderColor={theme.border}>
            <Card.Header padding="$4">
              <XStack justifyContent="space-between" alignItems="flex-start">
                <YStack flex={1} space="$2">
                  <XStack alignItems="center" space="$3">
                    <Ionicons
                      name="person-circle"
                      size={32}
                      color={theme.primary}
                    />
                    <YStack>
                      <Text color={theme.textPrimary} fontSize="$8">
                        Profile
                      </Text>
                    </YStack>
                  </XStack>
                  <XStack alignItems="center" space="$2" marginTop="$1">
                    <MaterialIcons
                      name="email"
                      size={18}
                      color={theme.textSecondary}
                    />
                    <Text
                      color={theme.textSecondary}
                      fontSize="$5"
                      fontWeight="500"
                    >
                      {profile.email || 'No email'}
                    </Text>
                  </XStack>
                  <XStack alignItems="center" space="$2" marginTop="$2">
                    <MaterialIcons
                      name="calendar-today"
                      size={18}
                      color={theme.textSecondary}
                    />
                    <Text color={theme.textSecondary} fontSize="$5">
                      Member since {formatDate(profile.createdAt)}
                    </Text>
                  </XStack>
                </YStack>
                <XStack space="$2">
                  <TouchableOpacity
                    onPress={toggleTheme}
                    style={[
                      {
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderWidth: 1,
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <MaterialIcons
                      name={mode === 'dark' ? 'light-mode' : 'dark-mode'}
                      size={20}
                      color={theme.textPrimary}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleEditPress}
                    style={{
                      backgroundColor: theme.primary,
                      paddingHorizontal: 16,
                      paddingVertical: 8,
                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <MaterialIcons name="edit" size={18} color="#FFFFFF" />
                    <Text color="#FFFFFF" fontWeight="600">
                      Edit
                    </Text>
                  </TouchableOpacity>
                </XStack>
              </XStack>
            </Card.Header>
          </Card>

          <Card backgroundColor={theme.surface} borderColor={theme.border}>
            <Card.Header padding="$4">
              <YStack space="$4">
                <XStack alignItems="center" space="$3">
                  <MaterialIcons
                    name="person"
                    size={24}
                    color={theme.textPrimary}
                  />
                  <Text
                    fontSize="$7"
                    fontWeight="600"
                    color={theme.textPrimary}
                  >
                    Personal Information
                  </Text>
                </XStack>

                <YStack space="$3">
                  <ProfileFieldItem
                    icon="badge"
                    label="Name"
                    value={profile.name}
                    isPublic={profile.publicProfile.showName}
                    primaryColor={theme.primary}
                    textPrimaryColor={theme.textPrimary}
                    textSecondaryColor={theme.textSecondary}
                    successColor={theme.success || '#4CAF50'}
                    borderColor={theme.border}
                  />

                  <Separator borderColor={theme.border} marginVertical="$2" />

                  <ProfileFieldItem
                    icon="phone"
                    label="Phone"
                    value={profile.phone}
                    isPublic={profile.publicProfile.showPhone}
                    primaryColor={theme.primary}
                    textPrimaryColor={theme.textPrimary}
                    textSecondaryColor={theme.textSecondary}
                    successColor={theme.success || '#4CAF50'}
                    borderColor={theme.border}
                  />

                  <Separator borderColor={theme.border} marginVertical="$2" />

                  <ProfileFieldItem
                    icon="location-on"
                    label="Address"
                    value={profile.address}
                    isPublic={profile.publicProfile.showAddress}
                    primaryColor={theme.primary}
                    textPrimaryColor={theme.textPrimary}
                    textSecondaryColor={theme.textSecondary}
                    successColor={theme.success || '#4CAF50'}
                    borderColor={theme.border}
                  />
                </YStack>
              </YStack>
            </Card.Header>
          </Card>
          <Card backgroundColor={theme.surface} borderColor={theme.border}>
            <Card.Header padding="$4">
              <YStack space="$3">
                <XStack alignItems="center" space="$3">
                  <MaterialIcons name="logout" size={24} color={theme.error} />
                  <Text
                    fontSize="$7"
                    fontWeight="600"
                    color={theme.textPrimary}
                  >
                    Account
                  </Text>
                </XStack>

                <Paragraph color={theme.textSecondary}>
                  Sign out from your account
                </Paragraph>

                <Button
                  onPress={handleLogout}
                  backgroundColor={theme.error}
                  color="#FFFFFF"
                  icon={
                    <MaterialIcons name="logout" size={18} color="#FFFFFF" />
                  }
                  size="$4"
                >
                  Logout
                </Button>
              </YStack>
            </Card.Header>
          </Card>
        </YStack>
      </ScrollView>

      <Modal
        visible={isEditModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCancelPress}
        statusBarTranslucent={true}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.15)',
          }}
        >
          <View
            style={{
              flex: 1,
              marginTop: 40,
            }}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ flex: 1 }}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
              <TouchableOpacity
                style={{
                  flex: Platform.OS === 'ios' ? 0.1 : 0.05,
                  minHeight: Platform.OS === 'ios' ? 50 : 30,
                }}
                activeOpacity={1}
                onPress={handleCancelPress}
              />

              <View
                style={{
                  flex: 1,
                  backgroundColor: theme.background,
                  borderTopLeftRadius: 24,
                  borderTopRightRadius: 24,
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    paddingHorizontal: 20,
                    paddingTop: 20,
                    paddingBottom: 16,
                    borderBottomWidth: 1,
                    borderBottomColor: theme.border,
                  }}
                >
                  <XStack justifyContent="space-between" alignItems="center">
                    <XStack alignItems="center" space="$3">
                      <MaterialIcons
                        name="edit"
                        size={24}
                        color={theme.textPrimary}
                      />
                      <Text
                        fontSize="$7"
                        fontWeight="600"
                        color={theme.textPrimary}
                      >
                        Edit Profile
                      </Text>
                    </XStack>
                    <TouchableOpacity onPress={handleCancelPress}>
                      <MaterialIcons
                        name="close"
                        size={24}
                        color={theme.textSecondary}
                      />
                    </TouchableOpacity>
                  </XStack>
                </View>


                <ScrollView
                  style={{ flex: 1 }}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    padding: 20,
                    paddingBottom: 100,
                  }}
                  keyboardShouldPersistTaps="handled"
                  keyboardDismissMode="interactive"
                >
                  <YStack space="$5">
                    <EditFormField
                      icon="badge"
                      label="Name"
                      value={tempProfile.name}
                      placeholder="Enter your name"
                      onChangeText={text => updateTempField('name', text)}
                      isPublic={tempProfile.publicProfile.showName}
                      onTogglePublic={checked =>
                        updatePublicProfile('showName', checked)
                      }
                      backgroundColor={theme.surface}
                      borderColor={theme.border}
                      textPrimaryColor={theme.textPrimary}
                      textSecondaryColor={theme.textSecondary}
                      primaryColor={theme.primary}
                    />

                    <Separator borderColor={theme.border} marginVertical="$2" />

                    <YStack space="$3">
                      <XStack alignItems="center" space="$3">
                        <MaterialIcons
                          name="phone"
                          size={20}
                          color={theme.textSecondary}
                        />
                        <Label
                          htmlFor="phone"
                          fontSize="$5"
                          color={theme.textSecondary}
                          fontWeight="500"
                        >
                          Phone
                        </Label>
                      </XStack>

                      <PhoneInput
                        code={
                          splitedPhone.country ? splitedPhone.country : 'TR'
                        }
                        setCountryNumber={setCountryNumber}
                        countryNumber={countryNumber}
                        value={tempProfile.phone || ''}
                        onChangeText={text =>
                          updateTempField('phone', text || null)
                        }
                        placeholder="Enter phone number"
                        error={
                          tempProfile.phone && tempProfile.phone.length < 10
                            ? 'Invalid phone number'
                            : undefined
                        }
                      />

                      <XStack
                        justifyContent="space-between"
                        alignItems="center"
                        marginTop="$3"
                      >
                        <XStack alignItems="center" space="$3">
                          <MaterialIcons
                            name="visibility"
                            size={20}
                            color={theme.textSecondary}
                          />
                          <Text fontSize="$5" color={theme.textSecondary}>
                            Show phone publicly
                          </Text>
                        </XStack>
                        <Switch
                          checked={tempProfile.publicProfile.showPhone}
                          onCheckedChange={checked =>
                            updatePublicProfile('showPhone', checked)
                          }
                          backgroundColor={
                            tempProfile.publicProfile.showPhone
                              ? theme.primary
                              : theme.border
                          }
                          size="$3"
                        >
                          <Switch.Thumb animation="quick" />
                        </Switch>
                      </XStack>
                    </YStack>

                    <Separator borderColor={theme.border} marginVertical="$2" />

                    <EditFormField
                      icon="location-on"
                      label="Address"
                      value={tempProfile.address}
                      placeholder="Enter your address"
                      onChangeText={text =>
                        updateTempField('address', text || null)
                      }
                      isPublic={tempProfile.publicProfile.showAddress}
                      onTogglePublic={checked =>
                        updatePublicProfile('showAddress', checked)
                      }
                      multiline={true}
                      minHeight={100}
                      backgroundColor={theme.surface}
                      borderColor={theme.border}
                      textPrimaryColor={theme.textPrimary}
                      textSecondaryColor={theme.textSecondary}
                      primaryColor={theme.primary}
                    />


                    <YStack space="$3" marginTop="$4">
                      <XStack alignItems="center" space="$3">
                        <MaterialIcons
                          name="visibility"
                          size={20}
                          color={theme.textPrimary}
                        />
                        <Text
                          fontSize="$5"
                          color={theme.textPrimary}
                          fontWeight="600"
                        >
                          Public Profile Preview
                        </Text>
                      </XStack>
                      <Card
                        backgroundColor={theme.surface}
                        borderColor={theme.border}
                      >
                        <Card.Header padding="$4">
                          <YStack space="$3">
                            {tempProfile.publicProfile.showName && (
                              <XStack space="$3" alignItems="center">
                                <MaterialIcons
                                  name="badge"
                                  size={18}
                                  color={theme.textSecondary}
                                />
                                <YStack flex={1}>
                                  <Text
                                    color={theme.textSecondary}
                                    fontSize="$4"
                                  >
                                    Name
                                  </Text>
                                  <Text color={theme.textPrimary} fontSize="$5">
                                    {tempProfile.name}
                                  </Text>
                                </YStack>
                              </XStack>
                            )}

                            {tempProfile.publicProfile.showPhone &&
                              tempProfile.phone && (
                                <XStack space="$3" alignItems="center">
                                  <MaterialIcons
                                    name="phone"
                                    size={18}
                                    color={theme.textSecondary}
                                  />
                                  <YStack flex={1}>
                                    <Text
                                      color={theme.textSecondary}
                                      fontSize="$4"
                                    >
                                      Phone
                                    </Text>
                                    <Text
                                      color={theme.textPrimary}
                                      fontSize="$5"
                                    >
                                      {tempProfile.phone}
                                    </Text>
                                  </YStack>
                                </XStack>
                              )}

                            {tempProfile.publicProfile.showAddress &&
                              tempProfile.address && (
                                <XStack space="$3" alignItems="center">
                                  <MaterialIcons
                                    name="location-on"
                                    size={18}
                                    color={theme.textSecondary}
                                  />
                                  <YStack flex={1}>
                                    <Text
                                      color={theme.textSecondary}
                                      fontSize="$4"
                                    >
                                      Address
                                    </Text>
                                    <Text
                                      color={theme.textPrimary}
                                      fontSize="$5"
                                    >
                                      {tempProfile.address}
                                    </Text>
                                  </YStack>
                                </XStack>
                              )}

                            {!tempProfile.publicProfile.showName &&
                              !tempProfile.publicProfile.showPhone &&
                              !tempProfile.publicProfile.showAddress && (
                                <XStack
                                  alignItems="center"
                                  space="$3"
                                  justifyContent="center"
                                  paddingVertical="$2"
                                >
                                  <MaterialIcons
                                    name="visibility-off"
                                    size={18}
                                    color={theme.textSecondary}
                                  />
                                  <Text
                                    color={theme.textSecondary}
                                    fontStyle="italic"
                                    fontSize="$4"
                                  >
                                    No public information available
                                  </Text>
                                </XStack>
                              )}
                          </YStack>
                        </Card.Header>
                      </Card>
                    </YStack>
                  </YStack>
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </View>

          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: theme.background,
              borderTopWidth: 1,
              borderTopColor: theme.border,
              paddingHorizontal: 20,
              paddingVertical: 16,
              paddingBottom: Platform.OS === 'ios' ? 30 : 16,
            }}
          >
            <XStack space="$3" justifyContent="flex-end">
              <Button
                onPress={handleCancelPress}
                backgroundColor="transparent"
                borderColor={theme.border}
                borderWidth={1}
                color={theme.textPrimary}
                disabled={isSaving}
                size="$4"
                icon={
                  <MaterialIcons
                    name="close"
                    size={18}
                    color={theme.textPrimary}
                  />
                }
                fontSize="$5"
                flex={1}
              >
                Cancel
              </Button>
              <Button
                onPress={handleSavePress}
                backgroundColor={theme.primary}
                color="#FFFFFF"
                disabled={isSaving}
                icon={
                  isSaving ? (
                    () => <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <MaterialIcons name="check" size={18} color="#FFFFFF" />
                  )
                }
                size="$4"
                fontSize="$5"
                flex={1}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </XStack>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ProfileScreen;

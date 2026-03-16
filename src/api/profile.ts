import { Alert } from 'react-native';
import { BASE_URL, API_HEADERS } from '../config/constants';

export interface Profile {
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  publicProfile: {
    showName: boolean;
    showPhone: boolean;
    showAddress: boolean;
  };
  createdAt: string;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string | null;
  address?: string | null;
  showName?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
}

const getAuthHeaders = (token: string) => ({
  [API_HEADERS.AUTHORIZATION]: `Bearer ${token}`,
  [API_HEADERS.CONTENT_TYPE]: API_HEADERS.CONTENT_TYPE_JSON,
  Accept: 'application/json',
  [API_HEADERS.NGROK_SKIP_BROWSER_WARNING]: 'true',
});

// Fetch authenticated user's profile
export const fetchUserProfile = async (
  token: string,
): Promise<Profile | null> => {
  try {
    const response = await fetch(`${BASE_URL}/users/me`, {
      method: 'GET',
      headers: getAuthHeaders(token),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `HTTP ${response.status}: ${errorData.message || response.statusText}`,
      );
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      Alert.alert('Error', `Failed to load profile: ${error.message}`, [
        { text: 'OK' },
      ]);
    }
    return null;
  }
};

// Update user profile with new information
export const updateUserProfile = async (
  token: string,
  currentProfile: Profile,
  updatedProfile: Profile,
  countryNumber?: string,
): Promise<Profile | null> => {
  try {
    const requestBody: UpdateProfileRequest = {};

    if (currentProfile.name !== updatedProfile.name) {
      requestBody.name = updatedProfile.name;
    }

    if (currentProfile.phone !== updatedProfile.phone) {
      const phone = countryNumber
        ? `+${countryNumber}${updatedProfile.phone}`
        : updatedProfile.phone;
      requestBody.phone = phone;
    }

    if (currentProfile.address !== updatedProfile.address) {
      requestBody.address = updatedProfile.address;
    }

    if (
      currentProfile.publicProfile.showName !==
      updatedProfile.publicProfile.showName
    ) {
      requestBody.showName = updatedProfile.publicProfile.showName;
    }

    if (
      currentProfile.publicProfile.showPhone !==
      updatedProfile.publicProfile.showPhone
    ) {
      requestBody.showPhone = updatedProfile.publicProfile.showPhone;
    }

    if (
      currentProfile.publicProfile.showAddress !==
      updatedProfile.publicProfile.showAddress
    ) {
      requestBody.showAddress = updatedProfile.publicProfile.showAddress;
    }

    if (Object.keys(requestBody).length === 0) {
      return updatedProfile;
    }

    const response = await fetch(`${BASE_URL}/users/me`, {
      method: 'PATCH',
      headers: getAuthHeaders(token),
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `HTTP ${response.status}: ${errorData.message || response.statusText}`,
      );
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      Alert.alert('Error', `Failed to update profile: ${error.message}`, [
        { text: 'OK' },
      ]);
    }
    return null;
  }
};

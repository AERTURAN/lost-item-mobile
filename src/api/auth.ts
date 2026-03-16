import Config from 'react-native-config';
import { BASE_URL, API_HEADERS } from '../config/constants';

export type BackendUser = Record<string, any>;

// Remove sensitive fields from user object
function sanitizeUser(user: BackendUser): BackendUser {
  if (!user) return null;
  const sanitized = { ...user };
  delete sanitized.__v;
  delete sanitized.emailVerificationExpires;
  delete sanitized.emailVerificationToken;
  delete sanitized.password;
  return sanitized;
}

// Centralized auth API request handler
async function makeAuthRequest(endpoint: string, body: Record<string, any>) {
  const res = await fetch(`${BASE_URL}/auth/${endpoint}`, {
    method: 'POST',
    headers: {
      [API_HEADERS.CONTENT_TYPE]: API_HEADERS.CONTENT_TYPE_JSON,
      [API_HEADERS.NGROK_SKIP_BROWSER_WARNING]: 'true',
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Request failed: ${res.status}`);
  }

  return data;
}

// Authenticate user with email and password
export async function requestLogin(email: string, password: string) {
  const data = await makeAuthRequest('login', {
    email: email.trim(),
    password,
  });

  const token = data?.access_token ?? data?.token ?? data?.accessToken;
  const user = sanitizeUser(data?.user ?? (token ? data?.user : data));

  return { user, token };
}

// Register new user account
export async function requestRegister(
  name: string,
  email: string,
  password: string,
) {
  const data = await makeAuthRequest('register', { name, email, password });

  const token = data?.access_token ?? data?.token ?? data?.accessToken;
  const user = sanitizeUser(data?.user ?? (token ? data?.user : data));

  return { user, token };
}

// Request password reset via email
export const requestForgotPassword = async (email: string) => {
  const response = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: {
      [API_HEADERS.CONTENT_TYPE]: API_HEADERS.CONTENT_TYPE_JSON,
    },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

export const verifyResetCode = async (email: string, code: string) => {
  const response = await fetch(`${BASE_URL}/auth/verify-reset-code`, {
    method: 'POST',
    headers: {
      [API_HEADERS.CONTENT_TYPE]: API_HEADERS.CONTENT_TYPE_JSON,
    },
    body: JSON.stringify({ email, code }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Invalid code');
  }

  return data;
};

export const resetPassword = async (tempToken: string, newPassword: string) => {
  const response = await fetch(`${BASE_URL}/auth/reset-password`, {
    method: 'POST',
    headers: {
      [API_HEADERS.CONTENT_TYPE]: API_HEADERS.CONTENT_TYPE_JSON,
      [API_HEADERS.AUTHORIZATION]: `Bearer ${tempToken}`,
    },
    body: JSON.stringify({ newPassword }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Password reset failed');
  }

  return data;
};

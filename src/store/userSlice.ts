import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type RawUser = Record<string, any> | null;

interface UserState {
  user: RawUser;
  isLoggedIn: boolean;
}

// Remove sensitive fields before storing in Redux
function sanitizeUser(raw: Record<string, any> | null): RawUser {
  if (!raw) return null;
  const u: Record<string, any> = { ...raw };
  delete u.__v;
  delete u.emailVerificationExpires;
  delete u.emailVerificationToken;
  delete u.password;
  if (u.EmailVerified !== undefined && u.emailVerified === undefined) {
    u.emailVerified = u.EmailVerified;
    delete u.EmailVerified;
  }
  return u;
}

const initialState: UserState = {
  user: null,
  isLoggedIn: false,
};

const slice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    login(state, action: PayloadAction<RawUser>) {
      const sanitized = sanitizeUser(action.payload);
      state.user = sanitized;
      state.isLoggedIn = !!sanitized;
    },
    logout(state) {
      state.user = null;
      state.isLoggedIn = false;
    },
    setUser(state, action: PayloadAction<RawUser>) {
      const sanitized = sanitizeUser(action.payload);
      state.user = sanitized;
      state.isLoggedIn = !!sanitized;
    },
  },
});

export const { login, logout, setUser } = slice.actions;
export default slice.reducer;

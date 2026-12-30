import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { User, UserProfile } from '../../types';

interface AuthState {
  token: string | null;
  user: User | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// Require login first whenever the app is freshly opened (sessionStorage clears when tab/app closes)
localStorage.removeItem('ayurwell_jwt');
localStorage.removeItem('ayurwell_user');

const initialToken = sessionStorage.getItem('ayurwell_jwt');
const initialUser = (() => {
  try {
    const saved = sessionStorage.getItem('ayurwell_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
})();

const initialState: AuthState = {
  token: initialToken,
  user: initialUser,
  profile: null,
  isAuthenticated: Boolean(initialToken),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ token: string; userId: number; email: string; fullName: string }>
    ) => {
      state.token = action.payload.token;
      state.user = {
        id: action.payload.userId,
        email: action.payload.email,
        fullName: action.payload.fullName,
        role: 'ROLE_USER',
      };
      state.profile = null;
      state.isAuthenticated = true;
      sessionStorage.setItem('ayurwell_jwt', action.payload.token);
      sessionStorage.setItem('ayurwell_user', JSON.stringify(state.user));
    },
    setProfile: (state, action: PayloadAction<UserProfile | null>) => {
      if (
        action.payload?.email &&
        state.user?.email &&
        action.payload.email.toLowerCase() !== state.user.email.toLowerCase()
      ) {
        return;
      }
      state.profile = action.payload;
      if (action.payload?.fullName) {
        if (!state.user) {
          state.user = {
            id: action.payload.userId || 0,
            email: action.payload.email || '',
            fullName: action.payload.fullName,
            role: 'ROLE_USER',
          };
        } else {
          state.user.fullName = action.payload.fullName;
        }
        sessionStorage.setItem('ayurwell_user', JSON.stringify(state.user));
      }
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.profile = null;
      state.isAuthenticated = false;
      sessionStorage.removeItem('ayurwell_jwt');
      sessionStorage.removeItem('ayurwell_user');
      localStorage.removeItem('ayurwell_jwt');
      localStorage.removeItem('ayurwell_user');
      localStorage.removeItem('ayurwell_latest_prakriti');
      localStorage.removeItem('ayurwell_retake_active');
      localStorage.removeItem('ayurwell_user_allergies');
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setCredentials, setProfile, logout, setLoading, setError } = authSlice.actions;
export default authSlice.reducer;

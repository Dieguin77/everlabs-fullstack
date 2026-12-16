import { createSlice, createAsyncThunk, createAction } from '@reduxjs/toolkit';
import { ApiError, authApi, User } from '../../services/api';

const SESSION_EXPIRED = 'Sua sessão expirou. Entre de novo.';

interface AuthState {
  user: User | null;
  token: string | null;
  /** True while a login is being sent. */
  isLoading: boolean;
  /** True while a saved token is being checked, right after the page loads. */
  isCheckingSession: boolean;
  error: string | null;
  isAuthenticated: boolean;
  /** True while the (free-tier) backend seems to be waking up and the request is being retried. */
  isWakingServer: boolean;
}

const savedToken = localStorage.getItem('token');

// A saved token alone does not sign anyone in: the profile is loaded first (see App.tsx).
const initialState: AuthState = {
  user: null,
  token: savedToken,
  isLoading: false,
  isCheckingSession: !!savedToken,
  error: null,
  isAuthenticated: false,
  isWakingServer: false,
};

const wakingServerDetected = createAction('auth/wakingServerDetected');

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue, dispatch }) => {
    try {
      const response = await authApi.login(email, password, {
        onWaking: () => dispatch(wakingServerDetected()),
      });
      localStorage.setItem('token', response.data.token);
      return response.data;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const getProfile = createAsyncThunk<User, void, { rejectValue: { message: string; expired: boolean } }>(
  'auth/getProfile',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const response = await authApi.getProfile({
        onWaking: () => dispatch(wakingServerDetected()),
      });
      return response.data;
    } catch (error) {
      // Only a real "this session is not valid" discards the token. A server that is down
      // or waking up must not sign anyone out.
      const expired = error instanceof ApiError && [401, 403, 404].includes(error.status);
      if (expired) localStorage.removeItem('token');
      return rejectWithValue({ message: expired ? SESSION_EXPIRED : (error as Error).message, expired });
    }
  }
);

const signOut = (state: AuthState) => {
  state.user = null;
  state.token = null;
  state.isAuthenticated = false;
  state.isCheckingSession = false;
  localStorage.removeItem('token');
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      signOut(state);
      state.error = null;
    },
    sessionExpired: (state) => {
      signOut(state);
      state.error = SESSION_EXPIRED;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.isWakingServer = false;
        state.error = null;
      })
      .addCase(wakingServerDetected, (state) => {
        state.isWakingServer = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isWakingServer = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.isWakingServer = false;
        state.error = action.payload as string;
      })
      // Get Profile
      .addCase(getProfile.pending, (state) => {
        state.isCheckingSession = true;
        state.isWakingServer = false;
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.isCheckingSession = false;
        state.isWakingServer = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.isCheckingSession = false;
        state.isWakingServer = false;
        state.isAuthenticated = false;
        if (action.payload?.expired) state.token = null;
        state.error = action.payload?.message ?? null;
      });
  },
});

export const { logout, sessionExpired, clearError } = authSlice.actions;
export default authSlice.reducer;

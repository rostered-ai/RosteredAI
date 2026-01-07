import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

import type { AuthState, LoginPayload, LoginResponse } from './types';
import { API_BASE_URL } from '@/services/apiservices';

// const URL = 'https://localhost:7015/api/Auth/login';
const URL = `${API_BASE_URL}/identity/api/Auth/login`;

export const login = createAsyncThunk<LoginResponse, LoginPayload>(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${URL}`, payload);
      return response.data as LoginResponse;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || 'Login failed. Please try again.';
      return rejectWithValue(message);
    }
  },
);

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      localStorage.removeItem('token');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data;
        localStorage.setItem('accessToken', action.payload.data.accessToken);
        localStorage.setItem('refreshToken', action.payload.data.refreshToken);

        localStorage.setItem('user', JSON.stringify(action.payload.data));
      })
      .addCase(login.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout } = authSlice.actions;

export default authSlice.reducer;

export const loginUserDetails = (state: any) => state.auth.user;

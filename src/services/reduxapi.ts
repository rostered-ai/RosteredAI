import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type { RootState } from '../app/store';

// change BASE_URL to your API
const BASE_URL = process.env.REACT_APP_API_BASE_URL || 'https://rostered.ai/';

export const reduxapi = createApi({
  reducerPath: 'reduxapi',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).user.current?.accessToken ?? null;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
    credentials: 'include', // if needed
  }),
  tagTypes: ['User', 'Auth'],
  endpoints: (builder) => ({
    getProfile: builder.query<UserProfile, void>({
      query: () => '/me',
      providesTags: ['User'],
    }),
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Auth'],
    }),
    // add more endpoints here
  }),
});

export const { useGetProfileQuery, useLoginMutation } = reduxapi;

/* ----- Types used above ----- */
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    roles: string[];
  };
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
}

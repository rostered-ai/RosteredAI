import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
  PayloadAction,
} from '@reduxjs/toolkit';

import type { User } from '@/types/user.model';

import { unwrap, api } from '../../lib/api-client';

// Thunk: fetch current user (returns User)
export const fetchCurrentUser = createAsyncThunk<
  User,
  void,
  { rejectValue: string }
>('user/fetchCurrentUser', async (_, { rejectWithValue }) => {
  try {
    // unwrap returns ApiResponse<User> where .data is User
    const res = await unwrap<User>(api.get('/users/me'));
    return res.data; // <-- return User (not the wrapper)
  } catch (err: any) {
    const message =
      err?.response?.data?.message || err.message || 'Failed to fetch user';
    return rejectWithValue(message);
  }
});

// Thunk: fetch list of users (returns User[])
export const fetchUsers = createAsyncThunk<
  User[],
  void,
  { rejectValue: string }
>('user/fetchUsers', async (_, { rejectWithValue }) => {
  try {
    // If your API returns { data: User[] } unwrap<User[]>(...) then res.data is User[]
    const res = await unwrap<User[]>(api.get('/users'));
    return res.data;
  } catch (err: any) {
    const message =
      err?.response?.data?.message || err.message || 'Failed to fetch users';
    return rejectWithValue(message);
  }
});

// entity adapter for users list (defaults to `id` as selectId)
const usersAdapter = createEntityAdapter<User>({
  sortComparer: (a, b) => (a.firstName || '').localeCompare(b.firstName || ''),
});

interface UsersState {
  current: User | null;
  loadingCurrent: boolean;
  errorCurrent?: string | null;

  usersLoaded: ReturnType<typeof usersAdapter.getInitialState>;
  loadingList: boolean;
  errorList?: string | null;
}

const initialState: UsersState = {
  current: null,
  loadingCurrent: false,
  errorCurrent: null,

  usersLoaded: usersAdapter.getInitialState(),
  loadingList: false,
  errorList: null,
};

const slice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<User | null>) {
      state.current = action.payload;
      state.errorCurrent = null;
      if (action.payload?.accessToken) {
        api.defaults.headers.common['Authorization'] =
          `Bearer ${action.payload.accessToken}`;
      } else {
        delete api.defaults.headers.common['Authorization'];
      }
    },
    clearUser(state) {
      state.current = null;
      state.errorCurrent = null;
      delete api.defaults.headers.common['Authorization'];
    },
    addUser(state, action: PayloadAction<User>) {
      usersAdapter.addOne(state.usersLoaded, action.payload);
    },
    removeUser(state, action: PayloadAction<string>) {
      usersAdapter.removeOne(state.usersLoaded, action.payload);
    },
    upsertUser(state, action: PayloadAction<User>) {
      usersAdapter.upsertOne(state.usersLoaded, action.payload);
    },
  },
  extraReducers(builder) {
    builder
      // fetchCurrentUser
      .addCase(fetchCurrentUser.pending, (s) => {
        s.loadingCurrent = true;
        s.errorCurrent = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (s, action) => {
        s.loadingCurrent = false;
        s.current = action.payload;
        s.errorCurrent = null;
        if (action.payload?.accessToken) {
          api.defaults.headers.common['Authorization'] =
            `Bearer ${action.payload.accessToken}`;
        }
      })
      .addCase(fetchCurrentUser.rejected, (s, action) => {
        s.loadingCurrent = false;
        s.errorCurrent = (action.payload as string) ?? 'Failed to fetch user';
      })

      // fetchUsers list
      .addCase(fetchUsers.pending, (s) => {
        s.loadingList = true;
        s.errorList = null;
      })
      .addCase(fetchUsers.fulfilled, (s, action) => {
        s.loadingList = false;
        s.errorList = null;
        usersAdapter.setAll(s.usersLoaded, action.payload);
      })
      .addCase(fetchUsers.rejected, (s, action) => {
        s.loadingList = false;
        s.errorList = (action.payload as string) ?? 'Failed to fetch users';
      });
  },
});

export const { setUser, clearUser, addUser, removeUser, upsertUser } =
  slice.actions;
export const userReducer = slice.reducer;

// adapter selectors helper
export const usersAdapterSelectors = usersAdapter.getSelectors<{
  user: UsersState;
}>((state) => state.user.usersLoaded);

export default slice;

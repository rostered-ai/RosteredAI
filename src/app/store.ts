import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';

import { userReducer } from '@/features/users/user.slice';
import locationGroupReducer from '@/features/auth/components/system-settings/locationGroup/redux/locatonGroup.slice';
import permissionReducer from '@/features/auth/components/system-settings/permissions/redux/permission.slice';
import AuthReducer from '@/features/auth/authslice';

// 1) plain root reducer for typing
export const rootReducer = combineReducers({
  user: userReducer,
  locationGroup: locationGroupReducer,
  permission: permissionReducer,
  auth: AuthReducer,
  // add other reducers here...
});

export type RootState = ReturnType<typeof rootReducer>;

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'], // persist user (usually tokens). adjust as needed.
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // ignore redux-persist actions
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store);
export type AppDispatch = typeof store.dispatch;

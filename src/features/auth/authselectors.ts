import { createSelector } from 'reselect';

// eslint-disable-next-line import/no-restricted-paths
import type { RootState } from '../../app/store';

// If you have a separate auth slice, use that name.
// In the current store the user slice contains user/auth info, so use state.user.
const selectUserSlice = (state: RootState) => state.user;

export const selectIsAuthenticated = createSelector(
  [selectUserSlice],
  (s) => !!s.current?.accessToken,
);

export const selectAuthToken = createSelector(
  [selectUserSlice],
  (s) => s.current?.accessToken ?? null,
);

export const selectAuthUser = createSelector(
  [selectUserSlice],
  (s) => s.current ?? null,
);

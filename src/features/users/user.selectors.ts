import { createSelector } from 'reselect';

import type { RootState } from '@/app/store';
import type { Permission } from '@/types/user.model';

// base slice selector
const selectUserSlice = (state: RootState) => state.user;

export const selectCurrentUser = createSelector(
  selectUserSlice,
  (s) => s.current,
);
export const selectCurrentUserLoading = createSelector(
  selectUserSlice,
  (s) => s.loadingCurrent,
);
export const selectCurrentUserError = createSelector(
  selectUserSlice,
  (s) => s.errorCurrent,
);

// list selectors (from adapter)
export const selectUsersEntities = (state: RootState) =>
  state.user.usersLoaded.entities;
export const selectUsersIds = (state: RootState) => state.user.usersLoaded.ids;
export const selectUsersList = (state: RootState) =>
  Object.values(state.user.usersLoaded.entities).filter(Boolean);

// permissions selector
export const selectPermissions = createSelector(
  selectCurrentUser,
  (user) => user?.userPermissions?.value?.permissions ?? [],
);

// permission helpers (pure)
export const canView = (permissions: Permission[], menuCode: string) =>
  permissions.some((p) => p.menuCode === menuCode && p.isView);

export const canManage = (permissions: Permission[], menuCode: string) =>
  permissions.some((p) => p.menuCode === menuCode && p.isManage);

export const hasAccess = (
  permissions: Permission[],
  menuCode: string,
  action: 'view' | 'manage' | 'delete' = 'view',
) => {
  switch (action) {
    case 'manage':
      return canManage(permissions, menuCode);
    case 'delete':
      return permissions.some((p) => p.menuCode === menuCode && p.isDelete);
    default:
      return canView(permissions, menuCode);
  }
};

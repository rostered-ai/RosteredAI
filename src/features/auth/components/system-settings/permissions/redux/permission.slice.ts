import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PermissionState } from './type';
import {
  fetchPermissions,
  fetchPermissionRolesRoles,
  savePermission,
  assignedUserRoles,
  deleteRole,
} from './permission.actions';

const initialState: PermissionState = {
  data: [],
  loadingPermission: false,
  loadingpermissionRole: false,
  loadingsave: false,
  loadingAssignedUser: false,
  loadingDelete: false,
  error: null,
  permissionRoles: [],
  assignedUser: {},
};

export const permissionSlice = createSlice({
  name: 'permission',
  initialState,
  reducers: {
    clearPermissionsList: (state) => {
      state.data = [];
      state.error = null;
    },
    clearPermissionsRole: (state) => {
      state.permissionRoles = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      /* ---------- fetchPermissions ---------- */
      .addCase(fetchPermissions.pending, (state) => {
        state.loadingPermission = true;
        state.error = null;
      })
      .addCase(fetchPermissions.fulfilled, (state, action) => {
        state.loadingPermission = false;
        state.data = action.payload;
      })
      .addCase(fetchPermissions.rejected, (state, action) => {
        state.loadingPermission = false;
        state.error = action.payload as string;
      })

      /* ---------- fetchTenantRoles ---------- */
      .addCase(fetchPermissionRolesRoles.pending, (state) => {
        state.loadingpermissionRole = true;
        state.error = null;
      })
      .addCase(fetchPermissionRolesRoles.fulfilled, (state, action) => {
        state.loadingpermissionRole = false;
        state.permissionRoles = action.payload;
      })
      .addCase(fetchPermissionRolesRoles.rejected, (state, action) => {
        state.loadingpermissionRole = false;
        state.error = action.payload as string;
      })
      /* ---------- assignedUserRoles ---------- */
      .addCase(assignedUserRoles.pending, (state: PermissionState) => {
        state.loadingAssignedUser = true;
        state.error = null;
      })
      .addCase(assignedUserRoles.fulfilled, (state, action) => {
        state.loadingAssignedUser = false;
        state.assignedUser = action.payload ?? {};
      })
      .addCase(assignedUserRoles.rejected, (state, action) => {
        state.loadingAssignedUser = false;
        state.error = action.payload as string;
      })
      /* ---------- deleteRole ---------- */
      .addCase(deleteRole.pending, (state) => {
        state.loadingDelete = true;
        state.error = null;
      })
      .addCase(deleteRole.fulfilled, (state, action) => {
        state.loadingDelete = false;
        state.permissionRoles = action.payload;
      })
      .addCase(deleteRole.rejected, (state, action) => {
        state.loadingDelete = false;
        state.error = action.payload as string;
      })
      /* ---------- savePermission ---------- */
      .addCase(savePermission.pending, (state: PermissionState) => {
        state.loadingpermissionRole = true;
        state.error = null;
      })
      .addCase(
        savePermission.fulfilled,
        (state: PermissionState, action: PayloadAction<any>) => {
          state.loadingsave = false;
          // After saving, you may want to refresh list or push data
          // state.data.push(action.payload);
        },
      )
      .addCase(
        savePermission.rejected,
        (state: PermissionState, action: PayloadAction<any>) => {
          state.loadingsave = false;
          state.error = action.payload as string;
        },
      );
  },
});

export const { clearPermissionsList, clearPermissionsRole } =
  permissionSlice.actions;

export default permissionSlice.reducer;

/* Selectors */
export const selectPermissions = (state: any) => state.permission.data;
export const selectAssignUser = (state: any) => state.permission.assignedUser;
export const selectLoadingAssignedUser = (state: any) =>
  state.permission.loadingAssignedUser;
export const selectPermissionsRole = (state: any) =>
  state.permission.permissionRoles;
export const selectPermissionLoading = (state: any) =>
  state.permission.loadingPermission;
export const selectPermissionRoleLoading = (state: any) =>
  state.permission.loadingpermissionRole;
export const selectPermissionError = (state: any) => state.permission.error;

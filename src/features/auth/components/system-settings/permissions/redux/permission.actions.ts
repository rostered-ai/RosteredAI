import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  assignedUserRolesPayload,
  PAYLOADDelete,
  PermissionRolesPayload,
  RolePermissionPayload,
} from './type';
import {
  AssignUserResponse,
  SavePermissionResponse,
} from '../Manage Permissions/type';
import { getData, newPostData } from '@/services/apiservices';

export const fetchPermissions = createAsyncThunk(
  'permission/fetchAll',
  async (payload: PermissionRolesPayload, { rejectWithValue }) => {
    try {
      const response: any = await newPostData(
        'tenant',
        `api/Permission/get-all-tenant-roles`,
        payload,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const fetchPermissionRolesRoles = createAsyncThunk(
  'permission/fetchTenantRoles',
  async (
    { tenantId, roleId }: { tenantId: string; roleId?: string },
    { rejectWithValue },
  ) => {
    try {
      const response: any = await getData(
        'tenant',
        `api/Permission/get-all-tenant-permissions?tenantId=${tenantId}${roleId ? `&roleId=${roleId}` : ''}`,
      );
      console.log('response', response);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const savePermission = createAsyncThunk<
  SavePermissionResponse, // <-- RETURN TYPE
  RolePermissionPayload
>('permission/savePermission', async (data, { rejectWithValue }) => {
  try {
    const response = await newPostData(
      'tenant',
      'api/Permission/save-permission',
      data,
    );
    return response as SavePermissionResponse;
  } catch (error: any) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

export const assignedUserRoles = createAsyncThunk<
  AssignUserResponse, // <-- RETURN TYPE
  assignedUserRolesPayload
>('permission/assignUser', async (data, { rejectWithValue }) => {
  try {
    const response: any = await getData(
      'tenant',
      `api/Permission/get-all-assigned-users-roles?roleId=${data.roleId}&page=${data.page}&pageSize=${data.pageSize}`,
    );
    return response as AssignUserResponse;
  } catch (error: any) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

export const deleteRole = createAsyncThunk(
  'permission/delete',
  async (payloadDelete: PAYLOADDelete, { rejectWithValue }) => {
    try {
      const response: any = await newPostData(
        'tenant',
        `api/Permission/delete-roles`,
        payloadDelete,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

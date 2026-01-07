import { createAsyncThunk } from '@reduxjs/toolkit';
import { LocationGroupListPayload, SaveLocationGroupApi } from '../type';
import api from '@/api/axiosInstance';
import {
  DeletePermissionPayload,
  SavePermissionResponse,
} from '../../permissions/Manage Permissions/type';
import { newPostData } from '@/services/apiservices';

export const fetchLocationGroupList = createAsyncThunk(
  'locationGroup/fetchAll',
  async (data: LocationGroupListPayload, { rejectWithValue }) => {
    try {
      const response: any = await newPostData(
        'tenant',
        `/get-tenant-location-group-list`,
        data,
      );
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const saveLocationGroup = createAsyncThunk<
  SavePermissionResponse, // <-- RETURN TYPE
  SaveLocationGroupApi
>('locationGroup/saveLocationGroup', async (data, { rejectWithValue }) => {
  try {
    const response = await api.post('/save-location-group', data);
    return response.data as SavePermissionResponse;
  } catch (error: any) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

export const deleteLocationGroup = createAsyncThunk(
  'locationGroup/delete',
  async (LocationGroupID: string, { rejectWithValue }) => {
    try {
      const response: any = await api.post(
        `api/Tenant/delete-location-groups?LocationGroupID=${LocationGroupID}`,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

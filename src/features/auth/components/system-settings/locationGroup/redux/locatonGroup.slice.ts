import { createSlice } from '@reduxjs/toolkit';
import { InitialStateType } from '../type';
import {
  fetchLocationGroupList,
  saveLocationGroup,
} from './locationGroup.action';

const initialState: InitialStateType = {
  groupList: [],
  loadingGrouplist: false,
  error: null,
  loadingSaveLocationGroup: false,
};

export const locationGroupSlice = createSlice({
  name: 'locationGroup',
  initialState,
  reducers: {
    clearLocationGroupList: (state) => {
      state.groupList = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      /* ---------- fetch list ---------- */
      .addCase(fetchLocationGroupList.pending, (state) => {
        state.loadingGrouplist = true;
        state.error = null;
      })
      .addCase(fetchLocationGroupList.fulfilled, (state, action) => {
        state.loadingGrouplist = false;
        state.groupList = action.payload;
      })
      .addCase(fetchLocationGroupList.rejected, (state, action) => {
        state.loadingGrouplist = false;
        state.error = action.payload as string;
      })
      /* ---------- save ---------- */
      .addCase(saveLocationGroup.pending, (state) => {
        state.loadingSaveLocationGroup = true;
        state.error = null;
      })
      .addCase(saveLocationGroup.fulfilled, (state, action) => {
        state.loadingSaveLocationGroup = false;
        // state.groupList.push(action.payload);
      })
      .addCase(saveLocationGroup.rejected, (state, action) => {
        state.loadingSaveLocationGroup = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearLocationGroupList } = locationGroupSlice.actions;

export default locationGroupSlice.reducer;

/* Selectors */
export const getLocationGropuList = (state: any) =>
  state?.locationGroup?.groupList;
export const selectPermissionLoading = (state: any) =>
  state.locationGroup.loadingGrouplist;
export const selectPermissionError = (state: any) => state.locationGroup.error;
export const saveLocationLoading = (state: any) =>
  state.locationGroup.loadingSaveLocationGroup;

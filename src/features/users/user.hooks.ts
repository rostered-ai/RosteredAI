import { useCallback, useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@/app/hooks';

import {
  selectCurrentUser,
  selectCurrentUserLoading,
  selectUsersList,
} from './user.selectors';

import { fetchCurrentUser, fetchUsers } from '@/features/users/user.slice';

export const useUserProfile = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const isLoading = useAppSelector(selectCurrentUserLoading);

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  const refetch = useCallback(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return { user, isLoading, refetch };
};

export const useUsers = () => {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectUsersList);
  const isLoading = useAppSelector((s) => s.user.loadingList);

  useEffect(() => {
    if (users.length === 0) dispatch(fetchUsers());
  }, [dispatch, users.length]);

  const refetch = useCallback(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  return { users, isLoading, refetch };
};

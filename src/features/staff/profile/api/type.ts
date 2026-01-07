import { UserAI } from '@/types/api';

export interface FetchContractsParams {
  user: UserAI | null;
  staffUserId?: string;
  page: number;
  pageSize: number;
  selectedTab: number;
  isDocument?: boolean;
  statusIds?: any[];
}

import { ReactNode } from 'react';

export interface RequirePermissionProps {
  featureName: string;
  children: ReactNode;
}

export type Permissions = Permission[];

export interface Permission {
  moduleName: string;
  featureName: string;
  menuCode: string;
  isManage: boolean;
  isView: boolean;
  isDelete: boolean;
  menuOrder: number;
}

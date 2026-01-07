export type SideNavigationItem = {
  name: string;
  to: string;
  icon: string;
  isSystemAdmin?: boolean;
  isAdmin?: boolean;
  isEmployee?: boolean;
  isUser?: boolean;
  allowedRoles?: string[];
  featureName?: string;
  menuCode?: string;
  menuCodes?: string[];
  children?: SideNavigationItem[];
};

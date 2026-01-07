interface BreadcrumbItem {
    readonly label: string;
    readonly path?: string;
}

export interface AppPageLayoutProps {
    readonly breadcrumbs: readonly BreadcrumbItem[];
    readonly header: React.ReactNode;
    readonly sidebar: React.ReactNode;
    readonly children: React.ReactNode;
}

export interface AppSidebarProps {
    iconSize?: string
}

export interface AppHeaderProps {
  user?: string;
  email?: string;
}

export interface StaffMember {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  position: string;
}
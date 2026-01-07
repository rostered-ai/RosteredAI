export interface PreviewProps {
  open: boolean;
  onClose: () => void;
  SelectedData?: any;
  image?: any;
  title: string;
  actions: any;
}

export interface Action {
  label: string;
  onClick: () => void;
  icon?: string;
  variant?: 'primary' | 'dark' | 'danger' | 'default' | 'green' | string;
  disabled?: boolean;
  type?: 'button' | 'submit';
}

export type WidthOption =
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | 'full'
  | string;

export interface SmallBottomSidePanelProps {
  open: boolean;
  title?: string;
  children?: any;
  actions?: Action[];
  onClose: () => void;
  showOverlay?: boolean;
  animationDuration?: number;
  width?: WidthOption;
  checkboxLabel?: string;
  checkboxValue?: boolean;
  onCheckboxChange?: (checked: boolean) => void;
  hideChildren?: boolean;
  showHeader?: boolean;
  isBackground?: boolean;
  requiredSign?: boolean;
} 
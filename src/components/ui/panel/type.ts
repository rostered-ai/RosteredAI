export interface DeletePanelWithConfirmaionProps {
  open: boolean;
  onClose: () => void;
  handleDelete: () => void;
  content: React.ReactNode;
  btnLabel: string;
  title: string;
  isDisabled?: boolean;
}

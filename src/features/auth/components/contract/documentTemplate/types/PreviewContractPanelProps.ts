import { MenuState } from '../../types';

export interface PreviewContractPanelProps {
  menuState: MenuState;
  previewTitle: string;
  htmlContent?: string;
  pdfTemplateId: number | null;
}

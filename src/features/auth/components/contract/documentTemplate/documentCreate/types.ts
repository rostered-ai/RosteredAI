import { Document } from '../../api/type';

export interface DocumentCreateProps {
  handleFile: (file: any) => void;
  areas: any[];
  loading: boolean;
  setHierarchicalAreas?: (areas: string[]) => void;
  editData?: Document | null;
  editFlow?: boolean;
  fileName: string | null;
}

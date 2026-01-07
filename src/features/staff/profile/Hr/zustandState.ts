import { create } from 'zustand';

interface ContractState {
  ContractId: string | null;
  setContractId: (id: string) => void;
  clearContractId: () => void;
  pdfUrl?: string;
  setPdfUrl?: (url: string) => void;
  clearPdfUrl?: () => void;
  dataContract?: any;
  setDataContract?: (data: any) => void;
}

export const useContractIdStore = create<ContractState>((set) => ({
  ContractId: null,
  setContractId: (id) => set({ ContractId: id }),
  clearContractId: () => set({ ContractId: null }),
  pdfUrl: undefined,
  setPdfUrl: (url) => set({ pdfUrl: url }),
  clearPdfUrl: () => set({ pdfUrl: undefined }),
  dataContract: null,
  setDataContract: (data) => set({ dataContract: data }),
}));

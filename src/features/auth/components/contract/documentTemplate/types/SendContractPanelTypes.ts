export interface ContractReviewPanelRef {
  validate: () => Promise<boolean>;
  submit: () => void;
  getValues?: () => any;
}

export interface SlideoverProps {
  allSelectedContracts?: any;
  currentIndex?: number;
  existingData?: any;
  selectedContracts?: any;
  selectedDocuments?: any;
  selectedEmployee?: any;
  setReviewData?: React.Dispatch<React.SetStateAction<any[]>>;
  reviewData?: any[];
  dynamicFieldData?: any[];
  allSelectedDocuments?: any[];
}

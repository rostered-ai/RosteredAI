import { ContractDocumentFormValues } from '@/features/auth/components/contract/documentTemplate/contractDocumentFromScratch/validationSchema';
import { Document } from './api/type';
import { OnboardingSentToStaffItem } from './onboardingProcess/api/type';
import { MouseEvent } from 'react';

// types.ts
export type CardAction = {
  label: string;
  color: string;
  textColor: string;
  action?: () => void;
};

export type HrCreateCard = {
  id: number;
  title: string;
  description: string;
  illustration: string;
  primaryAction?: CardAction;
  secondaryAction?: CardAction;
  backgroundColor: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  needPermission?: boolean;
};

export interface DocumentState {
  existing: boolean;
  scratch: boolean;
  documentPanel: boolean;
  formPanel: boolean;
  sendContractPanel: boolean;
  previewContractPanel: boolean;
  auditLog: boolean;
  editArea: boolean;
  version: boolean;
}

export type DocumentPanelKey =
  | 'existing'
  | 'scratch'
  | 'documentPanel'
  | 'formPanel'
  | 'sendContractPanel'
  | 'previewContractPanel'
  | 'auditLog'
  | 'editArea'
  | 'version';

export interface MenuState {
  navigate: (path: string) => void;
  isOpen: boolean;
  anchorEl: HTMLElement | null;
  openMenu: (event: React.MouseEvent<HTMLElement>) => void;
  closeMenu: () => void;
  document: DocumentState;
  setDocument: (value: DocumentState) => void;
  setDocumentType: (type: DocumentPanelKey | DocumentPanelKey[]) => void;
  isLoading: boolean;
  setIsLoading: (value: boolean) => void;
  resetDocument: () => void;
  closeDocumentPanel: (key: keyof DocumentState) => void;
}

export interface CreateTemplateOptionProps {
  menuState: MenuState;
}

export interface HrCreateOptionsProps {
  menuState: MenuState;
}

export type ContractEditData = Partial<ContractDocumentFormValues> & {
  id?: string;
  fileName?: string | null;
  tblContractDocuSealFieldId?: string | null;
  tags?: string | { tag: string; color: string }[];
};

export interface DocumentfromScratchPanelProps {
  menuState: MenuState;
  editData?: ContractEditData;
  isRedirect?: boolean;
  isPdf: boolean;
  isResetFilter?: () => void;
}

export interface ExistingContractDocumentPanelProps {
  menuState: MenuState;
}

export interface DocumentPanelProps {
  menuState: MenuState;
  editFlow?: boolean;
  editData?: Document | null;
  loadContracts?: () => void;
}

export interface DocumentSuccess {
  contractId: string;
  docusealPDFTemplateId: number;
  docusealPDFTemplateIdJwtToken: string;
  success: boolean;
  message: string;
}

export interface FormPanelProps {
  menuState: MenuState;
}

export interface SendContractPanelProps {
  menuState: MenuState;
}

export interface EditAreaTemplateOptionProps {
  menuState: MenuState;
  areaDetails?: Document | null;
  loadContracts?: () => void;
}

export type AuditLogPanelProps = Readonly<{
  menuState: {
    readonly isLoading: boolean;
    readonly document: {
      readonly auditLog: boolean;
    };
    readonly resetDocument: () => void;
  };
  selectedRows?: OnboardingSentToStaffItem | ContractCommunication | any | null;
}>;

export interface VersionListingProps {
  menuState: MenuState;
  previewTitle?: string;
  contractId?: string;
}

export interface ContractCommunication {
  id: string;
  templateName: string;
  employmentTypes: string;
  departmentRoles: string;
  tags: string;
  effectiveDate: string;
  areas: string;
  description: string;
  effectiveFromDate: string;
  ackRequired: boolean;
  docuSealPDFTempId: number | null;
  documentContent: string;
  documentURL: string;
  createdBy: string;
  createdOn: string;
  modifiedBy: string | null;
  modifiedOn: string | null;
  isArchived: boolean;
  isDelete: boolean;
  tblTenantId: number;
  contractTypeLookUpId: number;
  contractTypeLookUpName: string;
  status: { statusId: string; statusName: string };
  contractCommunicationResponses: ContractCommunicationResponse[];
}

export interface ContractCommunicationResponse {
  id: string;
  sentByUserId: number;
  sentToUserId: number;
  sentByUser: string;
  sentToUser: string;
  dateSent: string;
  currentStatusId: string;
  currentStatusName: string;
  updatedContractURL: string;
  updatedContractContent: string;
  modifiedBy: string | null;
  modifiedByName: string | null;
}

export interface AuditLogData {
  id: number;
  actionDate: string;
  actionByUser: string;
  ipAddress: string;
  document: string;
}

export interface DocumentRow {
  id: number;
  createdDate?: string;
  documentName: string;
  areaLocation: string;
}

export interface DocumentApiParams {
  tenantId: string;
  userId: string;
  employmentTypeFilter: string;
  templateType: string;
  roleTypeFilter: string;
  statusTypeFilter: string;
  contractTypeFilter: string;
  locationWithAreaFilter: string;
  tagFilter: string;
  isDocument: boolean;
  search?: string;
  sortBy?: string;
  order?: string;
  page?: number;
  pageSize?: number;
  status?: string | null;
}

interface ContractStatus {
  statusName: string;
  statusId: string;
}

interface ContractCommunicationResponse {
  id: string;
  submissionID: number;
  sentByUserId: string;
  sentToUserId: string;
  sentByUser: string;
  sentToUser: string;
  dateSent: string;
  currentStatusId: string;
  currentStatusName: string;
  updatedContractURL: string | null;
  updatedContractContent: string | null;
  modifiedBy: string | null;
  modifiedByName: string | null;
}

export interface Document {
  id: string;
  templateName: string;
  employmentTypes: string | null;
  departmentRoles: string | null;
  tags: string | null;
  effectiveDate: string | null;
  isDocument: boolean;
  pdfToken: string | null;
  areas: string | null;
  description: string | null;
  effectiveFromDate: string | null;
  ackRequired: boolean;
  documentContent: string | null;
  documentURL: string | null;
  version: string;
  createdBy: string;
  createdOn: string;
  modifiedBy: string | null;
  modifiedOn: string | null;
  isDelete: boolean;
  tblTenantId: string;
  contractTypeLookUpId: string;
  useCase: number | null;
  contractTypeLookUpName: string | null;
  createdByName: string | null;
  modifiedByName: string | null;
  status: ContractStatus;
  isPDF: boolean;
  fileName: string | null;
  tblContractDocuSealFieldId: string | null;
  docuSealPDFTempId: number | null;
  contractCommunicationResponses: ContractCommunicationResponse[];
}

export interface DocumentListResponse {
  data: {
    data: {
      totalPages: number;
      totalRecords: number;
      contract: Document[];
    };
    message: string;
  };
  status: number;
  statusText: string;
  headers: Record<string, string>;
  config: Record<string, any>;
  request: Record<string, any>;
}

interface ContractCommunicationHistory {
  id: string;
  contractCommunicationId: string;
  contractId: string;
  statusId: string;
  updatedContractURL: string;
  updatedContractContent: string;
  comment: string;
  actionDate: string;
  performedByUserId: number;
  createdBy: string;
  createdOn: string;
}

interface VersionHistoryData {
  id: number;
  actions: string;
  user: string;
  time: string;
  changes: JSX.Element;
}

import { useEffect, useState } from 'react';
import { getStaffAI, getUserAI } from '@/lib/auth';
import { UserAI } from '@/types/api';
import Tab from '@/components/ui/tab/tab';
import { useStaff } from '@/features/auth/components/staff-components/reuseablestores';
import ContractDocsDashboard from './Hr/ContractDocsDashboard';
import { Contract } from './type';
import { fetchContractsApi } from './api/fetchContractsApi';

const ProfileTabs = () => {
  const staff: UserAI | null = getStaffAI();
  const users: UserAI | null = getUserAI();
  const user: UserAI | null = staff?.defaultRole ? staff : users;
  const staffDetails = useStaff();

  const [selectedTab, setSelectedTab] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [contractData, setContractData] = useState<Contract[]>([]);
  const [contractPage, setContractPage] = useState(1);
  const [contractRowsPerPage, setContractRowsPerPage] = useState(10);
  const [contractTotalCount, setContractTotalCount] = useState(0);
  const [documentData, setDocumentData] = useState<any[]>([]);
  const [documentPage, setDocumentPage] = useState(1);
  const [documentRowsPerPage, setDocumentRowsPerPage] = useState(10);
  const [documentTotalCount, setDocumentTotalCount] = useState(0);

  useEffect(() => {
    const loadContracts = async () => {
      setIsLoading(true);
      try {
        const { data, totalRecords, currentPage } = await fetchContractsApi({
          user,
          staffUserId: staffDetails?.staffDetails?.tblUserId,
          page: contractPage,
          pageSize: contractRowsPerPage,
          selectedTab,
          isDocument: false,
        });
        setContractData(data);
        setContractTotalCount(totalRecords);
        setContractPage(currentPage);
      } finally {
        setIsLoading(false);
      }
    };

    loadContracts();
  }, [selectedTab, contractPage, contractRowsPerPage]);

  useEffect(() => {
    const loadDocuments = async () => {
      setIsLoading(true);
      try {
        const { data, totalRecords, currentPage } = await fetchContractsApi({
          user,
          staffUserId: staffDetails?.staffDetails?.tblUserId,
          page: documentPage,
          pageSize: documentRowsPerPage,
          selectedTab,
          isDocument: true,
        });
        setDocumentData(data);
        setDocumentTotalCount(totalRecords);
        setDocumentPage(currentPage);
      } catch (error) {
        console.error('Error fetching contracts:', error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    };

    loadDocuments();
  }, [selectedTab, documentPage, documentRowsPerPage]);

  const handleRowsPerPageChangeContract = (newRowsPerPage: number) => {
    setContractRowsPerPage(newRowsPerPage);
    setContractPage(1);
  };

  const handlePageChangeContract = (page: number) => {
    setContractPage(page);
  };

  const handleRowsPerPageChangeDocument = (newRowsPerPage: number) => {
    setDocumentRowsPerPage(newRowsPerPage);
    setDocumentPage(1);
  };

  const handlePageChangeDocument = (page: number) => {
    setDocumentPage(page);
  };

  console.log('contractData', contractData);
  console.log('documentData', documentData);

  const tabs = ['Pending', 'Signed', 'Completed'];

  return (
    <Tab selectedTab={selectedTab} setSelectedTab={setSelectedTab} tabs={tabs}>
      {selectedTab === 0 && (
        <ContractDocsDashboard
          user={user}
          contractData={contractData}
          isLoading={isLoading}
          contractTotalCount={contractTotalCount}
          contractPage={contractPage}
          contractRowsPerPage={contractRowsPerPage}
          onRowsPerPageChangeContract={handleRowsPerPageChangeContract}
          onPageChangeContract={handlePageChangeContract}
          documentData={documentData}
          documentTotalCount={documentTotalCount}
          documentPage={documentPage}
          documentRowsPerPage={documentRowsPerPage}
          onRowsPerPageChangeDocument={handleRowsPerPageChangeDocument}
          onPageChangeDocument={handlePageChangeDocument}
        />
      )}
      {selectedTab === 1 && (
        <ContractDocsDashboard
          user={user}
          contractData={contractData}
          isLoading={isLoading}
          contractTotalCount={contractTotalCount}
          contractPage={contractPage}
          contractRowsPerPage={contractRowsPerPage}
          onRowsPerPageChangeContract={handleRowsPerPageChangeContract}
          onPageChangeContract={handlePageChangeContract}
          documentData={documentData}
          documentTotalCount={documentTotalCount}
          documentPage={documentPage}
          documentRowsPerPage={documentRowsPerPage}
          onRowsPerPageChangeDocument={handleRowsPerPageChangeDocument}
          onPageChangeDocument={handlePageChangeDocument}
        />
      )}
      {selectedTab === 2 && (
        <ContractDocsDashboard
          user={user}
          contractData={contractData}
          isLoading={isLoading}
          contractTotalCount={contractTotalCount}
          contractPage={contractPage}
          contractRowsPerPage={contractRowsPerPage}
          onRowsPerPageChangeContract={handleRowsPerPageChangeContract}
          onPageChangeContract={handlePageChangeContract}
          documentData={documentData}
          documentTotalCount={documentTotalCount}
          documentPage={documentPage}
          documentRowsPerPage={documentRowsPerPage}
          onRowsPerPageChangeDocument={handleRowsPerPageChangeDocument}
          onPageChangeDocument={handlePageChangeDocument}
        />
      )}
    </Tab>
  );
};

export default ProfileTabs;

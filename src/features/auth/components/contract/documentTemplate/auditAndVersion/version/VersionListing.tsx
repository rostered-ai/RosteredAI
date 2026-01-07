import { useEffect, useState } from 'react';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { VersionColumn } from './VersionColumn';
import { VersionHistoryData } from './type';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { VersionListingProps } from '../../../types';
import EyeIcon from '@/assets/contract/eye-icons.svg';
import { postData } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import { toast } from 'react-toastify';
import PreviewContractPanel from '../../PreviewContractPanel';

const VersionListing = ({
  menuState,
  previewTitle = '',
  contractId,
}: VersionListingProps) => {
  const user = getUserAI();

  const [isLoader, setIsLoader] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<keyof VersionHistoryData>(
    'id' as keyof VersionHistoryData,
  );
  const [versionHistoryData, setVersionHistoryData] = useState<
    VersionHistoryData[]
  >([]);
  const [htmlContent, setHtmlContent] = useState<string>('');
  const [pdfTemplateId, setPdfTemplateId] = useState<number | null>(null);

  useEffect(() => {
    getVersionHistory();
  }, [order, orderBy]);

  const getVersionHistory = async () => {
    setIsLoader(true);
    const data = {
      search: '',
      sortBy: orderBy,
      order: order,
      page: 1,
      pageSize: 10,
      contractId: contractId,
      tenantId: user?.tenantId,
    };
    try {
      const responseData: any = await postData(
        'staff',
        `/api/Contract/get-contract-versions`,
        data,
      );
      setVersionHistoryData(responseData.versions as any[]);
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoader(false);
    }
  };

  const handleError = (err: any) => {
    let errorMessage = 'Error fetching version history. Please try again.';

    if (err?.response?.data?.message) {
      errorMessage = err.response.data.message;
    } else if (err?.message) {
      errorMessage = err.message;
    } else if (typeof err === 'string') {
      errorMessage = err;
    } else if (err?.response?.data?.error) {
      errorMessage = err.response.data.error;
    }

    toast.error(errorMessage);
  };

  const extraActions = [
    {
      key: 'edit',
      text: '',
      action: (row: any) => {
        setHtmlContent(row.documentContent || '');
        setPdfTemplateId(row.docuSealPDFTempId || null);
        menuState.setDocumentType(['version', 'previewContractPanel']);
      },
      icon: EyeIcon,
      varient: 'outline-green',
      mode: 'edit',
    },
  ];

  const handleCloseDrawer = () => {
    menuState.resetDocument();
  };
  return (
    <>
      <PrimaryOffCanvas
        title={`Version History of ${previewTitle}`}
        width="717px"
        side="right"
        open={menuState.document.version}
        onClose={handleCloseDrawer}
        actions={[]}
      >
        <CommonTable<VersionHistoryData>
          isLoader={isLoader}
          columns={VersionColumn}
          data={versionHistoryData}
          idKey="id"
          page={page}
          rowsPerPage={rowsPerPage}
          totalRows={versionHistoryData.length}
          order={order}
          orderBy={orderBy}
          onPageChange={(event, newPage) => setPage(newPage)}
          onRowsPerPageChange={(newRowsPerPage) =>
            setRowsPerPage(newRowsPerPage)
          }
          onRequestSort={(property: keyof VersionHistoryData) => {
            const isAsc = orderBy === property && order === 'asc';
            setOrder(isAsc ? 'desc' : 'asc');
            setOrderBy(property);
          }}
          extraActions={extraActions}
        />
      </PrimaryOffCanvas>
      {menuState.document.previewContractPanel && (
        <PreviewContractPanel
          menuState={menuState}
          previewTitle={previewTitle}
          htmlContent={htmlContent}
          pdfTemplateId={pdfTemplateId}
        />
      )}
    </>
  );
};

export default VersionListing;

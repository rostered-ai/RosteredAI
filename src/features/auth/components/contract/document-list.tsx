import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { useMenuState } from './useMenuState';
import { useNavigate } from 'react-router-dom';
import { getUserAI } from '@/lib/auth';
import { documentColumnsOption } from './utils/document-columns';
import EyeIcon from '@/assets/contract/eye-icons.svg';
import EditIcon from '@/assets/blueEdit.svg';
import SendIcon from '@/assets/contract/send-icon.svg';
import SendDocument from './components/send-document';
import { useIsMobile } from '@/lib/mobilescreen';
import EditAreaDocument from './components/Edit-Area-Document';
import DocumentPanel from './documentTemplate/DocumentPanel';
import AuditLogPanel from './documentTemplate/auditAndVersion/audit/AuditLogPanel';
import VersionListing from './documentTemplate/auditAndVersion/version/VersionListing';
import { deleteDocumentApi, getDocumentList } from './api/document_api';
import { Document } from './api/type';
import PreviewContractPanel from './documentTemplate/PreviewContractPanel';
import ContractArchiveImage from '@/assets/contract/Archive-contract.svg';
import WithdrawDialog from './onboardingProcess/dialogs/withdraw-dialog';
import { toast } from 'react-toastify';
import { getData } from '@/services/apiservices';
import FilterDocumentList from './components/document-list-filter';
import { usePermissionContext } from '@/context/permission-context';

interface StatusItem {
  statusName: string;
  [key: string]: any;
}

export const DocumentList = () => {
  const { hasPermission } = usePermissionContext();
  const contractAndDocumentsPermission = {
    isView: hasPermission('HR.ContractsDocuments', 'view'),
    isManage: hasPermission('HR.ContractsDocuments', 'manage'),
    isDelete: hasPermission('HR.ContractsDocuments', 'delete'),
  };

  const user = getUserAI();
  const isMobile = useIsMobile(768);
  const navigate = useNavigate();
  const menuState = useMenuState();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [totalData, setTotalData] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [singleRowData, setSelectedSingleData] = useState<any>(null);
  const [orderBy, setOrderBy] = useState<keyof Document>('createdOn');
  const [sendDocOpen, setSendDocOpen] = useState<boolean>(false);
  const [documentData, setDocumentData] = useState<Document[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [previewTitle, setPreviewTitle] = useState<string>('');
  const [pdfTemplateId, setPdfTemplateId] = useState<number | null>(null);
  const [deleteOpen, setDeleteOpen] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<string>('');
  const [areaDetails, setAreaDetails] = useState<any>(null);
  const [editFlow, setEditFlow] = useState<boolean>(false);
  const [editData, setEditData] = useState<Document | null>(null);
  const [contractId, setContractId] = useState<string>('');
  const [areaList, setAreaList] = useState<any[]>([]);
  const [statusList, setStatusList] = useState<any[]>([]);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    if (!contractAndDocumentsPermission.isView) {
      navigate('/no-access');
    }
  }, [contractAndDocumentsPermission]);

  useEffect(() => {
    const fetchList = async () => {
      try {
        const responseArea: any = await getData(
          'tenant',
          `/api/Tenant/get-area?TenantID=${user?.tenantId}`,
        );
        setAreaList(responseArea);

        const responseStatus: StatusItem[] = await getData(
          'staff',
          `/api/Contract/get-all-contract-status-master`,
        );
        const neededStatus = new Set(['Active', 'Draft']);
        const filtered = responseStatus.filter((item) =>
          neededStatus.has(item.statusName),
        );
        setStatusList(filtered);
      } catch (error) {
        console.error('Error fetching areas:', error);
      }
    };
    fetchList();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, selectedFilters]);

  useEffect(() => {
    loadContracts();
  }, [searchTerm, page, rowsPerPage, order, selectedFilters]);

  const loadContracts = async () => {
    setIsLoading(true);
    try {
      const { data, totalRecords } = await getDocumentList({
        search: searchTerm,
        sortBy: orderBy,
        order: order,
        status: null,
        page: page,
        pageSize: rowsPerPage,
        tenantId: user?.tenantId,
        userId: '00000000-0000-0000-0000-000000000000',
        employmentTypeFilter: '',
        roleTypeFilter: '',
        statusTypeFilter:
          selectedFilters.status && selectedFilters.status?.[0] === 'All'
            ? ''
            : getStatusId(selectedFilters.status),
        templateType: '',
        contractTypeFilter: '',
        locationWithAreaFilter: selectedFilters?.areaIds?.join(',') || '',
        tagFilter: '',
        isDocument: true,
      });
      console.log('document data', data);
      setDocumentData(data);
      setTotalData(totalRecords);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusId = (status: any) => {
    if (status) {
      const matchedIds = statusList
        .filter((item) => status.includes(item.statusName))
        .map((item) => item.id);
      return matchedIds?.join(',') || '';
    } else {
      return '';
    }
  };

  const extraActions = [
    {
      key: 'editAreas',
      text: 'Areas',
      action: (row: any) => {
        setAreaDetails(row);
        menuState.setDocumentType('editArea');
      },
      icon: EditIcon,
      varient: 'light',
      mode: 'edit',
    },
    {
      key: 'edit',
      text: '',
      action: (row: any) => {
        setEditData(row);
        setSendDocOpen(true);
      },
      icon: SendIcon,
      varient: 'outline-primary',
      mode: 'edit',
      disable: (row: any) =>
        row.status.statusId !== 'b58ef812-99f4-4f07-b3bc-0c0eb2eae20b',
    },
    {
      key: 'edit',
      text: '',
      action: (row: any) => {
        menuState.setDocumentType('previewContractPanel');
        setPreviewTitle(row.templateName);
        setPdfTemplateId(row.docuSealPDFTempId);
      },
      icon: EyeIcon,
      varient: 'outline-green',
      mode: 'edit',
    },
  ];

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const handleOpen = (event?: React.MouseEvent<HTMLElement>) => {
    menuState.setDocumentType('documentPanel');
    setEditFlow(false);
    setEditData(null);
  };

  const actions = useMemo(
    () => [
      {
        key: 'edit',
        text: 'Edit',
        action: (row: any) => {
          menuState.setDocumentType('documentPanel');
          setEditFlow(true);
          setEditData(row);
        },
        mode: 'edit',
      },
      {
        key: 'view',
        text: 'Version History',
        action: (row: any) => {
          setPreviewTitle(row.templateName || '');
          setContractId(row.id);
          menuState.setDocumentType('version');
        },
        mode: 'view',
      },
      {
        key: 'audit',
        text: 'Audit History',
        action: (row: any) => {
          setSelectedSingleData(row);
          menuState.setDocumentType('auditLog');
        },
        mode: 'view',
      },
      {
        key: 'delete',
        text: 'Delete',
        action: (row: any) => {
          setDeleteOpen(true);
          setDeleteId(row.id);
        },
        mode: 'delete',
      },
    ],
    [],
  );
  const mobileActions = useMemo(
    () => [
      {
        key: 'edit',
        text: 'Edit',
        action: (row: any) => {
          menuState.setDocumentType('documentPanel');
          setEditFlow(true);
          setEditData(row);
        },
        mode: 'edit',
      },
      {
        key: 'editArea',
        text: 'Edit Areas',
        action: (row: any) => {
          setAreaDetails(row);
          menuState.setDocumentType('editArea');
        },
        mode: 'archive',
      },
      {
        key: 'sendtoemployee',
        text: 'Send',
        action: (row: any) => {
          setEditData(row);
          setSendDocOpen(true);
        },
        mode: 'send',
        disable: (row: any) =>
          row.status.statusId !== 'b58ef812-99f4-4f07-b3bc-0c0eb2eae20b',
      },
      {
        key: 'view',
        text: 'Version History',
        action: (row: any) => {
          setPreviewTitle(row.templateName || '');
          setContractId(row.id);
          menuState.setDocumentType('version');
        },
        mode: 'view',
      },
      {
        key: 'audit',
        text: 'Audit History',
        action: (row: any) => {
          setSelectedSingleData(row);
          menuState.setDocumentType('auditLog');
        },
        mode: 'view',
      },
      {
        key: 'delete',
        text: 'Delete',
        action: (row: any) => {
          setDeleteOpen(true);
          setDeleteId(row.id);
        },
        mode: 'delete',
      },
    ],
    [],
  );
  const mobileExtraActions = [
    {
      key: 'edit',
      text: '',
      action: (row: any) => {
        menuState.setDocumentType('previewContractPanel');
        setPreviewTitle(row.templateName);
        setPdfTemplateId(row.docuSealPDFTempId);
      },
      icon: EyeIcon,
      varient: 'outline-green',
      mode: 'edit',
    },
  ];

  const deleteAction = [
    {
      label: 'Cancel',
      onClick: () => setDeleteOpen(false),
      variant: 'none',
      disabled: false,
    },
    {
      label: 'Delete',
      onClick: () => {
        handleDelete();
      },
      variant: 'danger',
      disabled: false,
    },
  ];

  const handleDelete = async () => {
    try {
      const { data } = await deleteDocumentApi(deleteId, user?.id || '');
      setDeleteOpen(false);
      if (data?.data.data) {
        toast.success(data?.data?.message || '');
        loadContracts();
      }
    } catch (error) {
      console.error('Error deleting document:', error);
    }
  };

  const activeActions = isMobile ? mobileActions : actions;
  const activeExtraActions = isMobile ? mobileExtraActions : extraActions;
  return (
    <>
      <div className="inner-page-container comman_header bg-white border-b border-[#eee]">
        <div className="comman_header">
          <div className="flex items-center text-xs gap-1 mb-4">
            <button onClick={() => navigate('/app/hr')}>HR</button>
            <ChevronRight className="w-4 h-4" />
            <button>Documents</button>
          </div>
        </div>
        <h1 className="text-3xl font-semibold">Documents</h1>
        <p className="hidden md:block text-sm ">
          Add documents to send to employees for acknowledgment at onboarding or
          during employment.
        </p>
      </div>
      <div className="inner-page-container">
        <div className="time-attendance-request-filters table-filters !pt-0">
          <TableFilterSection
            isBulkAction={false}
            isFilter={true}
            onSearchChange={handleSearchChange}
            filterComponent={
              <FilterDocumentList
                areaList={areaList}
                statusList={statusList}
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
              />
            }
            searchPlaceholderText="Search Documents"
            addButtonText="Create Document"
            addButtonTextOnClick={handleOpen}
          />
        </div>
        <CommonTable
          isLoader={isLoading}
          columns={documentColumnsOption}
          data={documentData || []}
          idKey="id"
          page={page}
          rowsPerPage={rowsPerPage}
          totalRows={totalData}
          order={order}
          orderBy={orderBy}
          onPageChange={(event, newPage) => setPage(newPage)}
          onRowsPerPageChange={(newRowsPerPage) => {
            setPage(1);
            setRowsPerPage(newRowsPerPage);
          }}
          onRequestSort={(property) => {
            const isAsc = orderBy === property && order === 'asc';
            setOrder(isAsc ? 'desc' : 'asc');
            setOrderBy(property);
          }}
          actions={activeActions}
          extraActions={activeExtraActions}
        />
      </div>

      {sendDocOpen && (
        <SendDocument
          open={sendDocOpen}
          onClose={() => setSendDocOpen(false)}
          SelectedData={editData}
        />
      )}

      {menuState.document.editArea && (
        <EditAreaDocument
          menuState={menuState}
          areaDetails={areaDetails}
          loadContracts={loadContracts}
        />
      )}

      {menuState.document.documentPanel && (
        <DocumentPanel
          menuState={menuState}
          editFlow={editFlow}
          editData={editData}
          loadContracts={loadContracts}
        />
      )}

      {menuState.document.previewContractPanel && (
        <PreviewContractPanel
          menuState={menuState}
          previewTitle={previewTitle}
          pdfTemplateId={pdfTemplateId}
        />
      )}

      {deleteOpen && (
        <WithdrawDialog
          onClose={() => setDeleteOpen(false)}
          open={deleteOpen}
          image={ContractArchiveImage}
          title="Are you sure you want to delete?"
          actions={deleteAction}
        />
      )}

      {menuState.document.auditLog && (
        <AuditLogPanel menuState={menuState} selectedRows={singleRowData} />
      )}

      {menuState.document.version && (
        <VersionListing
          menuState={menuState}
          previewTitle={previewTitle}
          contractId={contractId}
        />
      )}
    </>
  );
};

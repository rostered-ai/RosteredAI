import React, { useMemo, useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { contractsCommunicationColumnOptions } from './utils/contract-templates-columns';
import CreateTemplateOption from './CreateTemplateOption';
import { useMenuState } from './useMenuState';
import { useNavigate } from 'react-router-dom';
import SendContractPanel from './documentTemplate/SendContractPanel';
import FilterContractList from './components/contract-list-filter';
import { useContractList } from './api/contract-template-list';
import { getUserAI } from '@/lib/auth';
import { ContractCommunication } from './types';
import ArchiveContract from './components/archive-contract';
import PreviewContractPanel from './documentTemplate/PreviewContractPanel';
import ContractDocumentFromScratch from './documentTemplate/contractDocumentFromScratch/ContractDocumentFromScratch';
import AuditLogPanel from './documentTemplate/auditAndVersion/audit/AuditLogPanel';
import VersionListing from './documentTemplate/auditAndVersion/version/VersionListing';
import { getData } from '@/services/apiservices';
import { usePermissionContext } from '@/context/permission-context';

interface StatusItem {
  statusName: string;
  [key: string]: any;
}

export const ContractTemplateList = () => {
  const { hasPermission } = usePermissionContext();
  const contractAndDocumentsPermission = {
    isView: hasPermission('HR.ContractsDocuments', 'view'),
    isManage: hasPermission('HR.ContractsDocuments', 'manage'),
    isDelete: hasPermission('HR.ContractsDocuments', 'delete'),
  };
  const menuState = useMenuState();
  const [editData, setEditData] = useState<any>({});
  const navigate = useNavigate();
  const user = getUserAI();

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [contractData, setContractData] = useState<ContractCommunication[]>([]);
  const [totalData, setTotalData] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [deleteArchiveOpen, setDeleteArchiveOpen] = useState<boolean>(false);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [singleRowData, setSelectedSingleData] = useState<any>(null);
  const [orderBy, setOrderBy] =
    useState<keyof ContractCommunication>('createdOn');
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({});
  const [contractSentData, setContractSentData] = useState<any>(null);
  const [contractId, setContractId] = useState<string>('');
  const [previewTitle, setPreviewTitle] = useState<string>('');
  const [htmlContent, setHtmlContent] = useState<string>('');
  const [pdfTemplateId, setPdfTemplateId] = useState<number | null>(null);
  const [employeList, setEmployeList] = useState<any[]>([]);
  const [areaList, setAreaList] = useState<any[]>([]);
  const [tagsList, setTagsList] = useState<any[]>([]);
  const [rolesList, setRolesList] = useState<any[]>([]);
  const [statusList, setStatusList] = useState<any[]>([]);
  const [contractTypeList, setContractTypeList] = useState<any[]>([]);

  useEffect(() => {
    if (!contractAndDocumentsPermission.isView) {
      navigate('/no-access');
    }
  }, [contractAndDocumentsPermission]);

  const contractlist = useContractList({
    mutationConfig: {
      onSuccess: (data) => {
        setContractData(data?.contract);
        setTotalData(data?.totalRecords);
      },
      onError: () => {
        setContractData([]);
        setTotalData(0);
      },
    },
  });

  useEffect(() => {
    const fetchList = async () => {
      try {
        const responseEmploye: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=6E9CAD64-EFB6-49E7-BE30-A888116D5E09', //49
        );
        setEmployeList(responseEmploye);

        const responseArea: any = await getData(
          'tenant',
          `/api/Tenant/get-area?TenantID=${user?.tenantId}`,
        );
        setAreaList(responseArea);

        const responsetag: any = await getData(
          'staff',
          `/api/Contract/get-tag-list-for-filters?TenantId=${user?.tenantId}`,
        );
        setTagsList(responsetag.tags);

        const responseRoles: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=7D24BB22-B0D4-4A4B-B772-4D9D60720C70', //50
        );
        setRolesList(responseRoles);

        const responseStatus: StatusItem[] = await getData(
          'staff',
          `/api/Contract/get-all-contract-status-master`,
        );
        const neededStatus = new Set(['Active', 'Draft', 'Archived']);
        const filtered = responseStatus.filter((item) =>
          neededStatus.has(item.statusName),
        );
        setStatusList(filtered);

        const responseContract: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=0ABD47C0-46E1-4F85-978B-F8503735B743', //52
        );
        setContractTypeList(responseContract);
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
    const firstContract = selectedFilters.contract?.[0];
    let templateType = '';

    if (firstContract && firstContract !== 'All') {
      templateType = getContractType(firstContract);
    }

    const requestData = {
      search: searchTerm,
      sortBy: orderBy,
      order: order,
      status: null,
      page: page,
      pageSize: rowsPerPage,
      tenantId: user?.tenantId,
      userId: '00000000-0000-0000-0000-000000000000',
      employmentTypeFilter:
        selectedFilters.employement &&
        selectedFilters.employement?.[0] === 'All'
          ? ''
          : getEmployementId(selectedFilters.employement),
      roleTypeFilter:
        selectedFilters.role && selectedFilters.role?.[0] === 'All'
          ? ''
          : getRoleId(selectedFilters.role),
      statusTypeFilter:
        selectedFilters.status && selectedFilters.status?.[0] === 'All'
          ? ''
          : getStatusId(selectedFilters.status),
      templateType: templateType,
      contractTypeFilter: '',
      locationWithAreaFilter: selectedFilters?.areaIds?.join(',') || '',
      tagFilter: selectedFilters.tags?.join(',') || '',
    };

    contractlist.mutate({ data: requestData });
  }, [searchTerm, order, orderBy, page, rowsPerPage, selectedFilters]);

  const getContractType = (type: string) => {
    return type === 'Custom Contract' && type !== undefined ? 'html' : 'pdf';
  };

  const getEmployementId = (employement: any) => {
    if (employement) {
      const matchedIds = employeList
        .filter((item) => employement.includes(item.name))
        .map((item) => item.tblLookUpId);
      return matchedIds?.join(',') || '';
    } else {
      return '';
    }
  };

  const getRoleId = (role: any) => {
    if (role) {
      const matchedIds = rolesList
        .filter((item) => role.includes(item.name))
        .map((item) => item.tblLookUpId);
      return matchedIds?.join(',') || '';
    } else {
      return '';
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

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const handleOpen = (event?: React.MouseEvent<HTMLElement>) => {
    if (event) {
      setEditData({});
      menuState.openMenu(event);
    } else {
      menuState.openMenu({ currentTarget: null } as any);
    }
  };

  const handleDialogOpen = (row: any, mode: string) => {
    setSelectedSingleData(row);
    setDeleteArchiveOpen(true);
  };
  const actions = useMemo(
    () => [
      {
        key: 'edit',
        text: 'Edit',
        action: (row: any) => {
          setEditData(row);
          if (row.isPDF) {
            menuState.setDocumentType('existing');
          } else {
            menuState.setDocumentType('scratch');
          }
        },
        mode: 'edit',
        disable: (row: ContractCommunication) => row.isArchived,
      },
      {
        key: 'view',
        text: 'Preview/View',
        action: (row: ContractCommunication) => {
          setPreviewTitle(row.templateName || '');
          setHtmlContent(row.documentContent || '');
          setPdfTemplateId(row.docuSealPDFTempId || null);
          menuState.setDocumentType('previewContractPanel');
        },
        mode: 'view',
      },
      {
        key: 'sendtoemployee',
        text: 'Send to Employee',
        action: (row: ContractCommunication) => {
          setContractSentData(row);
          menuState.setDocumentType('sendContractPanel');
        },
        mode: 'send',
        disable: (row: ContractCommunication) =>
          row.status.statusId !== 'b58ef812-99f4-4f07-b3bc-0c0eb2eae20b',
      },
      {
        key: 'versionhistory',
        text: 'Version History',
        action: (row: ContractCommunication) => {
          setPreviewTitle(row.templateName || '');
          setContractId(row.id);
          menuState.setDocumentType('version');
        },
        mode: 'send',
      },
      {
        key: 'audithistory',
        text: 'Audit History',
        action: (row: ContractCommunication) => {
          setSelectedSingleData(row);
          menuState.setDocumentType('auditLog');
        },
        mode: 'send',
      },
      {
        key: 'archive',
        text: (row: ContractCommunication) =>
          row.isArchived ? 'UnArchive' : 'Archive',
        action: handleDialogOpen,
        mode: 'archive',
      },
    ],
    [],
  );

  return (
    <>
      <div className="inner-page-container comman_header bg-white border-b border-[#eee]">
        <div className="comman_header">
          <div className="flex items-center text-xs gap-1 mb-4">
            <button onClick={() => navigate('/app/hr')}>HR</button>
            <ChevronRight className="w-4 h-4" />
            <button>Contracts</button>
          </div>
        </div>
        <h1 className="text-3xl font-semibold">Contracts</h1>
        <p className="text-sm ">
          Add contracts to send to employees for acknowledgment or onboarding or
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
              <FilterContractList
                employeList={employeList}
                areaList={areaList}
                tagsList={tagsList}
                rolesList={rolesList}
                statusList={statusList}
                contractTypeList={contractTypeList}
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
              />
            }
            searchPlaceholderText="Search Contracts"
            addButtonText="Create Contract"
            addButtonTextOnClick={handleOpen}
          />

          {menuState.isOpen && <CreateTemplateOption menuState={menuState} />}
        </div>

        <CommonTable
          isLoader={contractlist.isPending}
          columns={contractsCommunicationColumnOptions}
          data={contractData}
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
          actions={actions}
        />
      </div>

      <ArchiveContract
        onClose={() => {
          setDeleteArchiveOpen(false);
        }}
        isResetFilter={() => {
          setDeleteArchiveOpen(false);
          setSelectedFilters({});
        }}
        open={deleteArchiveOpen}
        SelectedData={singleRowData}
      />

      {(menuState.document.scratch || menuState.document.existing) && (
        <ContractDocumentFromScratch
          menuState={menuState}
          editData={editData}
          isPdf={menuState.document.existing}
          isResetFilter={() => setSelectedFilters({})}
        />
      )}

      {menuState.document.sendContractPanel && (
        <SendContractPanel
          menuState={menuState}
          contractSentData={contractSentData}
          refresh={() => setSelectedFilters({})}
        />
      )}

      {menuState.document.previewContractPanel && (
        <PreviewContractPanel
          menuState={menuState}
          previewTitle={previewTitle}
          htmlContent={htmlContent}
          pdfTemplateId={pdfTemplateId}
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

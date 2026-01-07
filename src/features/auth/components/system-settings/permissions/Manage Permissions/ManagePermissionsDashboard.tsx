import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import { NavLink } from 'react-router-dom';
import { ManagePermissionColumn } from './ManagePermissionColumn';
import { ManagePermission } from './CreateAndUpdate/ManagePermission';
import { getUserAI } from '@/lib/auth';
import { deleteRole, fetchPermissions } from '../redux/permission.actions';
import { useAppDispatch } from '@/app/hooks';
import {
  selectPermissionLoading,
  selectPermissions,
} from '../redux/permission.slice';
import { Typography } from '@mui/material';
import DeletePanelWithConfirmaion from '@/components/ui/panel/DeletePanelWithConfirmaion';

export const ManagePermissionsDashboard = () => {
  const user = getUserAI();
  const dispatch = useAppDispatch();
  const permissions = useSelector(selectPermissions);
  const loading = useSelector(selectPermissionLoading);

  const [pageData, setPageData] = useState({ page: 1, pageSize: 10 });
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<string>('roleName');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<{
    model: boolean;
    data: any;
  }>({ model: false, data: null });
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<{
    editFlow: boolean;
    editId: string | null;
  }>({ editFlow: false, editId: null });

  useEffect(() => {
    getPermissionListApiCall();
  }, [
    order,
    orderBy,
    pageData.page,
    pageData.pageSize,
    searchTerm,
    user?.tenantId,
  ]);

  const getPermissionListApiCall = () => {
    const data = {
      search: searchTerm,
      sortBy: String(orderBy),
      order: String(order),
      status: null,
      page: pageData.page,
      pageSize: pageData.pageSize,
      tenantId: user?.tenantId,
    };
    if (user?.tenantId) {
      dispatch(fetchPermissions(data));
    }
  };

  const actions = [
    {
      key: 'edit',
      text: 'Edit',
      action: (row: any) => {
        setEdit({ editFlow: true, editId: row.tblRoleId });
      },
      mode: 'edit',
    },
    {
      key: 'delete',
      text: 'Delete',
      action: (row: any) => {
        setIsDeleteModalOpen({ model: true, data: row });
      },
      hide: (row: any) => row.roleType === 'Default Role',
      mode: 'delete',
    },
  ];

  const handleDeleteCallApi = async () => {
    const deleteData = {
      roleId: isDeleteModalOpen.data.tblRoleId,
      updatedBy: user?.id || '',
      isDeleted: true,
    };

    // Wait for delete to complete
    const result = await dispatch(deleteRole(deleteData));

    // If delete success
    if (deleteRole.fulfilled.match(result)) {
      setIsDeleteModalOpen({ model: false, data: null });

      const data = {
        search: searchTerm,
        sortBy: String(orderBy),
        order: String(order),
        status: null,
        page: pageData.page,
        pageSize: pageData.pageSize,
        tenantId: user?.tenantId,
      };

      dispatch(fetchPermissions(data)); // fetch fresh list
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setPageData((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  return (
    <div className="inner-page-container bg-white">
      <div className="staff-header-breadcrumb">
        <ul className="breadcrumb">
          <li>
            <NavLink to={'/app/system-settings'}>Settings</NavLink>
          </li>
          <li>
            <NavLink to={'/app/system-settings'}>Permissions</NavLink>
          </li>
          <li className="selected">Customise access & roles here</li>
        </ul>
      </div>
      <div className="text-xl md:text-3xl text-[#22222] font-semibold">
        <h1>General Permissions & Roles</h1>
      </div>
      <div style={{ borderTop: '1px solid #eee' }}></div>
      <div className="mt-7">
        <div className="time-attendance-request-filters table-filters">
          <TableFilterSection
            isBulkAction={false}
            isFilter={false}
            onSearchChange={handleSearchChange}
            searchPlaceholderText="Search Role"
            addButtonText="New Custome Role"
            addButtonTextOnClick={() => setOpen(true)}
          />
        </div>
        <CommonTable
          isLoader={loading}
          columns={ManagePermissionColumn}
          data={permissions?.data?.data || []}
          idKey="roleName"
          selectedRows={[]}
          page={pageData.page}
          rowsPerPage={pageData.pageSize}
          totalRows={permissions?.data?.totalRecords || 0}
          order={order}
          orderBy={orderBy}
          onPageChange={(event, newPage) =>
            setPageData((prev) => ({ ...prev, page: newPage }))
          }
          onRowsPerPageChange={(newRowsPerPage) =>
            setPageData((prev) => ({
              ...prev,
              pageSize: newRowsPerPage,
              page: 1,
            }))
          }
          onRequestSort={(property) => {
            const isAsc = orderBy === property && order === 'asc';
            setOrder(isAsc ? 'desc' : 'asc');
            setOrderBy(property as string);
          }}
          actions={actions}
        />
      </div>

      {open && (
        <ManagePermission
          open={open}
          setOpen={setOpen}
          getPermissionListApiCall={getPermissionListApiCall}
        />
      )}
      {edit.editFlow && (
        <ManagePermission
          open={edit.editFlow}
          setEdit={setEdit}
          edit={edit}
          getPermissionListApiCall={getPermissionListApiCall}
        />
      )}
      {isDeleteModalOpen.model && (
        <DeletePanelWithConfirmaion
          open={isDeleteModalOpen.model}
          onClose={() => setIsDeleteModalOpen({ model: false, data: null })}
          content={
            <Typography
              sx={{
                fontFamily: 'DM Sans',
                fontSize: '1.875rem',
                fontWeight: 600,
                color: '#111827',
              }}
            >
              Are you sure you want to delete <br />
              <span style={{ fontWeight: 700 }}>
                {`${isDeleteModalOpen.data?.roleName}’s`}
              </span>{' '}
              role?
            </Typography>
          }
          btnLabel="Yes, Delete it"
          title="Delete Role"
          handleDelete={handleDeleteCallApi}
        />
      )}
    </div>
  );
};

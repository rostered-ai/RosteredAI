import { useCallback, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import { LocationGroup } from './CreateAndUpdate/LocationGroup';
import { useAppDispatch } from '@/app/hooks';
import {
  deleteLocationGroup,
  fetchLocationGroupList,
} from './redux/locationGroup.action';
import { getUserAI } from '@/lib/auth';
import {
  getLocationGropuList,
  selectPermissionLoading,
} from './redux/locatonGroup.slice';
import { useSelector } from 'react-redux';
import { LocationGroupColumn } from './LocationGroupColumn';
import { LocationGroupRowItem } from './type';
import DeletePanelWithConfirmaion from '@/components/ui/panel/DeletePanelWithConfirmaion';
import { Typography } from '@mui/material';
import { PATH_APP } from '@/routes/paths';
import { toast } from 'react-toastify';

export const LocaionGrouplist = () => {
  const user = getUserAI();
  const dispatch = useAppDispatch();
  const locationGroupsList = useSelector(getLocationGropuList);
  const locationGroupsListLoading = useSelector(selectPermissionLoading);

  const [open, setOpen] = useState(false);
  const [pageData, setPageData] = useState({ page: 1, pageSize: 10 });
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] =
    useState<keyof LocationGroupRowItem>('groupName');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [edit, setEdit] = useState<{
    editFlow: boolean;
    editRowData: LocationGroupRowItem | null;
  }>({ editFlow: false, editRowData: null });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<{
    model: boolean;
    data: any;
  }>({ model: false, data: null });

  useEffect(() => {
    getLocationGroups();
  }, [
    searchTerm,
    orderBy,
    order,
    pageData.page,
    pageData.pageSize,
    user?.tenantId,
  ]);

  const getLocationGroups = useCallback(async () => {
    const data = {
      search: searchTerm,
      sortBy: orderBy,
      order: order,
      status: null,
      page: pageData.page,
      pageSize: pageData.pageSize,
      tenantId: user?.tenantId || '',
      locationFilter: '',
      areaFilter: '',
    };
    await dispatch(fetchLocationGroupList(data));
  }, [
    searchTerm,
    orderBy,
    order,
    pageData.page,
    pageData.pageSize,
    user?.tenantId,
  ]);

  const handleDeleteCallApi = async () => {
    // Wait for delete to complete
    const result = await dispatch(
      deleteLocationGroup(isDeleteModalOpen.data.groupId),
    );

    // If delete success
    if (deleteLocationGroup.fulfilled.match(result)) {
      setIsDeleteModalOpen({ model: false, data: null });
      toast.success(
        result?.payload?.message || 'Location Group deleted successfully',
      );
      getLocationGroups();
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const actions = [
    {
      key: 'edit',
      text: 'Edit',
      action: (row: LocationGroupRowItem) => {
        setEdit({ editFlow: true, editRowData: row });
      },
      mode: 'edit',
    },
    {
      key: 'delete',
      text: 'Delete',
      action: (row: LocationGroupRowItem) => {
        setIsDeleteModalOpen({ model: true, data: row });
      },
      mode: 'delete',
    },
  ];
  return (
    <div className="inner-page-container bg-white">
      <div className="staff-header-breadcrumb">
        <ul className="breadcrumb">
          <li>
            <NavLink to={PATH_APP.tenant_settings.root}>Settings</NavLink>
          </li>
          <li className="selected">Location Group</li>
        </ul>
      </div>
      <div className="text-xl md:text-3xl text-[#22222] font-semibold">
        <h1>Group</h1>
      </div>
      <div style={{ borderTop: '1px solid #eee' }}></div>
      <div className="mt-7">
        <div className="time-attendance-request-filters table-filters">
          <TableFilterSection
            isBulkAction={false}
            isFilter={false}
            onSearchChange={handleSearchChange}
            selectedRowsCount={0}
            searchPlaceholderText="Search Group"
            addButtonText="New Custome Role"
            addButtonTextOnClick={() => setOpen(true)}
          />
        </div>
        <CommonTable
          isLoader={locationGroupsListLoading}
          columns={LocationGroupColumn}
          data={locationGroupsList.groups || []}
          idKey="groupId"
          page={pageData.page}
          rowsPerPage={pageData.pageSize}
          totalRows={locationGroupsList.totalRecords || 0}
          order={order}
          orderBy={orderBy}
          onPageChange={(event, newPage) =>
            setPageData((prev) => ({ ...prev, page: newPage }))
          }
          onRowsPerPageChange={(newRowsPerPage) =>
            setPageData((prev) => ({ ...prev, pageSize: newRowsPerPage }))
          }
          onRequestSort={(property: keyof LocationGroupRowItem) => {
            const isAsc = orderBy === property && order === 'asc';
            setOrder(isAsc ? 'desc' : 'asc');
            setOrderBy(property);
          }}
          actions={actions}
        />
      </div>

      {open && (
        <LocationGroup
          open={open}
          setOpen={setOpen}
          getLocationGroups={getLocationGroups}
        />
      )}
      {edit.editFlow && (
        <LocationGroup
          open={edit.editFlow}
          setOpen={setOpen}
          setEdit={setEdit}
          edit={edit}
          getLocationGroups={getLocationGroups}
        />
      )}
      {isDeleteModalOpen.model && (
        <DeletePanelWithConfirmaion
          open={isDeleteModalOpen.model}
          onClose={() => setIsDeleteModalOpen({ model: false, data: null })}
          content={
            <>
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
            </>
          }
          btnLabel="Yes, Delete it"
          title="Delete Role"
          handleDelete={handleDeleteCallApi}
        />
      )}
    </div>
  );
};

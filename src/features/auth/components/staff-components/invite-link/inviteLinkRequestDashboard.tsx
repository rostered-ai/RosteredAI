import { Grid, MenuItem, Select } from '@mui/material';
import debounce from 'lodash.debounce';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import { TableColumn } from '@/components/ui/admin-common-table/admin-common-table'; // Adjusted the path to the correct location
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import Messages from '@/constants/messages';
import { getAdminAI, getUserAI } from '@/lib/auth';
import { API_BASE_URL, getData } from '@/services/apiservices';
import { validateAustralianMobile } from '@/utils/utility';

import FilterCaret from '../../../../../assets/FilterCaret.svg';
import { useRefetchData } from '../../admin-components/admin-store';

import { useAddLocation } from './api/add-location';
import { useGetInviteRequests } from './api/get-invite-requests';
import { useUpdateInviteRequestAccess } from './api/update-invite-request-access';
import { useUpdateInviteRequestPhone } from './api/update-invite-request-phone';
import InviteRequestDialog from './dialogs/inviteRequestDialog';
import {
  AccessLevelDropdown,
  columnOptionsInviteLink as defaultColumns,
  MobileNumberInput,
} from './table/table-column-options-InviteLink';
import MergeUserDialog from './dialogs/mergeUsersDialog';

export interface InviteLinkRequest {
  id: any;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  canBeMerge: true;
  access: string;
  modifiedBy?: any;
}

export const InviteLinkRequestDashboard = () => {
  const [inviteRequestData, setInviteRequestData] = useState<
    InviteLinkRequest[]
  >([]);

  const id = getUserAI();

  const [selectedRows, setSelectedRows] = useState<any>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const rowsPerPage = 10;

  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof InviteLinkRequest>('id');

  const [openMergeDialog, setOpenMergeDialog] = useState(false);
  const [rowToMerge, setRowToMerge] = useState<InviteLinkRequest | null>(null);

  const [totalData, setTotalData] = useState<number>(0);
  const [locations, setLocations] = useState<any[]>([]);

  const { refetchData } = useRefetchData(); // Access the refetchData state
  const [phoneNumberErrors, setPhoneNumberErrors] = useState<
    Record<string, string>
  >({});
  const [selectedLocation, setSelectedLocation] = useState('');
  const [accessLevelList, setAccessLevelList] = useState<any>([]);

  const [isSaving, setIsSaving] = useState(false); // Loading state for the "Accept" button
  const [updatedUserData, setUpdatedUserData] = useState<
    Record<string, Partial<InviteLinkRequest>>
  >({});

  const queryParams = useMemo(
    () => ({
      tenantId: id?.tenantId,
      // TenantId: '996f2050-0669-46ba-2576-08de06ecea96',
      sortby: 'CreatedDate',
      order: order,
      page: page,
      pagesize: rowsPerPage,
      search: search,
    }),
    [orderBy, order, page, rowsPerPage, search],
  );

  const { data, isLoading, error, refetch } = useGetInviteRequests({
    queryParams,
  });
  const admin = getAdminAI();
  const { setRefetchData } = useRefetchData();

  const user = getUserAI();

  useEffect(() => {
    if (data) {
      // Merge updatedUserData with the new data from the API
      const mergedData = data.inviteRequests.map((user: InviteLinkRequest) => ({
        ...user,
        ...updatedUserData[user.id], // Retain locally updated fields
      }));
      setInviteRequestData(mergedData || []);
      setTotalData(data.totalRecords || 0); // Update total count based on filtered data
    }
  }, [data, updatedUserData]);

  useEffect(() => {
    if (error) {
      setInviteRequestData([]);
      setTotalData(0);
    }
  }, [error]);

  useEffect(() => {
    refetch();
  }, [refetchData, refetch]);

  useEffect(() => {
    (async () => {
      try {
        const responseLocation: any = await getData(
          'tenant',
          `/api/Tenant/get-location?TenantID=${user?.tenantId}`,
        );
        const responseAccess: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=C0D2129E-CA9A-430D-8A01-DE7A42FAE09C', //38
        );
        setLocations(responseLocation || []);
        setAccessLevelList(responseAccess);
      } catch (err: any) {
        console.error('Error fetching locations:', err);
      }
    })();
  }, []);

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    newPage: number,
  ) => {
    setPage(newPage);
  };

  const handleSelectRow = (id: string) => {
    setSelectedRows((prevSelected: any) =>
      prevSelected.includes(id)
        ? prevSelected.filter((rowId: any) => rowId !== id)
        : [...prevSelected, id],
    );
  };
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedRows(
        inviteRequestData.map((row: InviteLinkRequest) => row.id),
      ); // Select all rows
    } else {
      setSelectedRows([]); // Deselect all rows
    }
  };
  const handleSearchChange = (value: string) => {
    setPage(1);
    setSearch(value);
  };
  const handleRequestSort = (property: keyof InviteLinkRequest) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleMergeUser = (row: InviteLinkRequest) => {
    console.log(row, 'rosw');
    setRowToMerge(row);
    setOpenMergeDialog(true);
  };

  const handleMergeDialogClose = () => {
    setOpenMergeDialog(false);
    setRowToMerge(null);

    // ✅ Trigger a data refresh
    // refetchData(); // This works because your useEffect listens for refetchData
  };

  const updateInviteRequestPhone = useUpdateInviteRequestPhone({
    mutationConfig: {
      onSuccess: () => {
        setRefetchData();
      },
      onError: (error: any) => {
        console.error('Failed to update system message:', error);
      },
    },
  });

  const addLocation = useAddLocation({
    mutationConfig: {
      onSuccess: () => {
        setRefetchData();
        setSelectedRows([]);
        setUpdatedUserData({});
        toast.success('Location accepted successfully.');
      },
      onError: (error: any) => {
        console.error('Error accepting location:', error);
        toast.error(
          error?.response?.data?.message ||
            'Failed to accept location. Please try again.',
        );
      },
    },
  });

  const updateInviteRequestAccess = useUpdateInviteRequestAccess({
    mutationConfig: {
      onSuccess: () => {
        setRefetchData();
      },
      onError: (error: any) => {
        console.error('Failed to update system message:', error);
      },
    },
  });

  const updateUserField = debounce(
    (id: string, updatedFields: Partial<InviteLinkRequest>) => {
      const phone = updatedFields.phoneNumber;
      console.log(id, 'id', updatedFields, 'updatefields');
      // ✅ Only validate if phone number is non-empty
      const isError =
        phone && phone.trim() !== ''
          ? validateAustralianMobile(
              phone,
              Messages.STAFF.mobile.required,
              Messages.STAFF.mobile.invalid,
            )
          : '';

      setPhoneNumberErrors((prev) => ({
        ...prev,
        [id]: isError ?? '',
      }));

      if (isError) return;

      setUpdatedUserData((prevData) => ({
        ...prevData,
        [id]: {
          ...prevData[id],
          ...updatedFields,
        },
      }));

      // if (!updatedFields?.canBeMerge) return;

      try {
        if (phone && phone.trim() !== '') {
          updateInviteRequestPhone.mutate({
            data: {
              id,
              phoneNumber: phone,
              modifiedBy: admin?.id,
            },
          });
          toast.success('Phone number updated successfully!');
        } else if (updatedFields.access) {
          console.log(updatedFields.access, 'acess');
          updateInviteRequestAccess.mutate({
            data: {
              id,
              accessLevel: updatedFields.access,
              modifiedBy: admin?.id,
            },
          });
          toast.success('Access level updated successfully!');
        }
      } catch (error) {
        console.error('Error updating user field:', error);
        toast.error('Failed to update user field. Please try again.');
      }
    },
    500,
  );

  // Deep clone to avoid mutating original config
  const customColumns: TableColumn<InviteLinkRequest>[] = defaultColumns.map(
    (col) => {
      if (col.id === 'canBeMerge') {
        return {
          ...col,
          id: 'canBeMerge' as keyof InviteLinkRequest, // Cast id to keyof InviteLinkRequest
          customRender: (row: InviteLinkRequest) => (
            <div className="form-group">
              <button
                className="btn btn-light btn-medium"
                onClick={() => handleMergeUser(row)}
              >
                Merge User
              </button>
            </div>
          ),
        };
      }
      if (col.id === 'phoneNumber') {
        return {
          ...col,
          id: 'phoneNumber' as keyof InviteLinkRequest, // Cast id to keyof InviteLinkRequest
          customRender: (row: InviteLinkRequest) => (
            <>
              <MobileNumberInput
                row={row}
                onUpdate={updateUserField}
                error={phoneNumberErrors}
              />
            </>
          ),
        };
      }
      if (col.id === 'access') {
        return {
          ...col,
          id: 'access' as keyof InviteLinkRequest, // Cast id to keyof InviteLinkRequest
          customRender: (row: InviteLinkRequest) => (
            <>
              <AccessLevelDropdown
                row={row}
                onUpdate={updateUserField}
                accessLevelList={accessLevelList}
              />
            </>
          ),
        };
      }
      return {
        ...col,
        id: col.id as keyof InviteLinkRequest,
      };
    },
  );

  const handleAcceptLocation = async () => {
    if (selectedRows.length === 0) {
      toast.error('Please select at least one user to accept location.');
      return;
    }

    if (!selectedLocation) {
      toast.error('Please select a location before proceeding.');
      return;
    }

    // ✅ Check for validation errors in selected rows
    const hasValidationError = selectedRows.some((rowId: any) => {
      const error = phoneNumberErrors?.[rowId];
      return error && error.trim() !== '';
    });

    if (hasValidationError) {
      toast.error(
        'Please ensure all phone number errors are fixed before submitting.',
      );
      return;
    }

    setIsSaving(true);
    try {
      await addLocation.mutateAsync({
        data: {
          tblUserIds: [...selectedRows],
          tblStaffLocationsName: allLocationsOptions.find(
            (s: any) => s.value === selectedLocation,
          )?.label,
          tenantId: id?.tenantId,
          tblTenantLocationId: selectedLocation,
          modifiedBy: id?.id,
        },
      });
    } catch (error) {
      console.error('Error accepting location:', error);
    } finally {
      setIsSaving(false); // Reset loading state
    }
  };

  const allLocationsOptions = locations.map((s: any) => ({
    label: s.locationName,
    value: s.tenantLocationId,
  }));
  return (
    <>
      <div className="inner-page-title flex bg-light">
        <div className="page-title-text">
          <h3>Invite Link Request</h3>
        </div>
      </div>
      <div className="inner-page-container">
        <div className="staff-filters flex justify-between table-filters">
          <TableFilterSection
            isFilter={false}
            isBulkAction={false}
            onSearchChange={handleSearchChange}
            searchPlaceholderText="Search by employee name, email"
            smallSearch={true}
          />
        </div>
        {!isLoading && inviteRequestData.length > 0 && (
          <div className="invite-link-location flex  justify-end md:-mt-20   !mb-5">
            <div className="form-group  text-start max-w-64 max-h-10">
              <label htmlFor="employmentType" className="form-label">
                Add Location
              </label>

              <SearchableSelect
                name="addLocation"
                options={allLocationsOptions}
                value={selectedLocation}
                onChange={(e: any) => setSelectedLocation(e.target.value)}
                error={false}
                placeholder="Select Location"
                searchConfig={{
                  placeholder: 'Search location',
                  width: '300px',
                }}
              />
            </div>
            <button
              onClick={() => setSelectedRows([])}
              className="btn btn-dark btn-medium mt-5 "
            >
              Decline
            </button>
            <button
              onClick={handleAcceptLocation}
              className="btn btn-primary btn-medium mt-5"
            >
              Accept
            </button>
          </div>
        )}
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <div className="invite-links-table">
            <CommonTable<InviteLinkRequest>
              columns={customColumns}
              data={inviteRequestData}
              idKey={'id' as keyof InviteLinkRequest}
              onSelectRow={handleSelectRow}
              selectedRows={selectedRows}
              onSelectAll={handleSelectAll}
              page={page}
              rowsPerPage={rowsPerPage}
              totalRows={totalData}
              onPageChange={handlePageChange}
              order={order}
              orderBy={orderBy}
              onRequestSort={handleRequestSort}
            />
          </div>
        )}
        {/* {!isLoading && inviteRequestData.length > 0 && (
          <div className="invite-link-location flex flex-wrap items-end">
            <div className="form-group">
            
              <label htmlFor="employmentType" className="form-label">
                Add Location
              </label>

              <SearchableSelect
                name="addLocation"
                options={allLocationsOptions}
                value={selectedLocation}
                onChange={(e: any) => setSelectedLocation(e.target.value)}
                error={false}
                placeholder="Select Location"
                searchConfig={{
                  placeholder: 'Search location',
                  width: '300px',
                }}
              />
          
            </div>
            <div className="flex flex-wrap items-center">
              <button
                className="btn btn-dark btn-medium"
                onClick={() => setSelectedRows([])}
              >
                Decline
              </button>
              <button
                className="btn btn-primary btn-medium"
                onClick={handleAcceptLocation}
              >
                {isSaving ? 'Saving...' : 'Accept'}
              </button>
            </div>
          </div>
        )} */}
      </div>

      {openMergeDialog && rowToMerge && (
        <MergeUserDialog
          open={openMergeDialog}
          onClose={handleMergeDialogClose}
          row={rowToMerge}
        />
      )}
    </>
  );
};

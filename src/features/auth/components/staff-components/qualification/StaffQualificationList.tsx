import { getStaffAI } from '@/lib/auth';
import { getData } from '@/services/apiservices';
import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography } from '@mui/material';

import { AddStaffQualification } from './component/AddStaffQualification';

import { toast } from 'react-toastify';
import { StaffQualificationColumns } from './StaffQualificationColumn';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import { EditStaffQualification } from './component/EditStaffQualification';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import DeleteStaffQualificationDialog from './component/DeleteStaffQualification';
import { StaffQualificationType } from './types/qualification.type';

interface StaffQualificationListProps {
  staffDetails?: any;
  isStaff?: boolean;
}

interface InfoBoxProps {
  title?: string;
  subtitle?: string;
  buttonLabel: string;
  className?: string;
  onClick?: () => void;
}

const InfoBox: React.FC<InfoBoxProps> = ({
  title,
  subtitle,
  buttonLabel,
  className,
  onClick,
}) => {
  return (
    <Box mb={4} className={className ?? ''}>
      {' '}
      {title && (
        <Typography
          variant="subtitle1"
          fontWeight={600}
          sx={{ fontSize: '20px' }}
          mb={3}
        >
          {title}
        </Typography>
      )}
      {subtitle && (
        <Box
          sx={{
            width: '100%',
            height: '161px',
            padding: '40px 20px',
            borderRadius: '20px',
            border: '1px solid rgba(243, 243, 243, 1)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '20px',
            backgroundColor: '#FAFAFA',
          }}
        >
          <Typography variant="subtitle1" fontWeight={600}>
            {subtitle}
          </Typography>

          <button
            type="button"
            className="light-sky-btn"
            style={{ width: 'max-content' }}
            onClick={onClick}
          >
            {buttonLabel}
          </button>
        </Box>
      )}
    </Box>
  );
};

const StaffQualificationList = ({
  staffDetails,
  isStaff,
}: StaffQualificationListProps) => {
  const staff = getStaffAI();

  const [qualificationList, setQualificationList] = useState<
    StaffQualificationType[]
  >([]);
  const { refetchData } = useRefetchData();
  const [openModel, setOpenModel] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [editModel, setEditModel] = useState<boolean>(false);
  const [deleteQualification, setDeleteQualification] =
    useState<boolean>(false);

  const [selectedQualification, setSelectedQualification] = useState<any>(null);
  const [page] = useState<number>(1);
  useEffect(() => {
    const fetchQualificationList = async () => {
      try {
        setIsLoading(true);
        const responseStaff: any = await getData(
          'staff',
          `get-staff-qualification-list?staffId=${staff?.staffId ?? staffDetails?.tblStaffId}`,
        );
        setQualificationList(responseStaff || []);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to fetch qualification list', error);
        toast.error('Failed to fetch qualification list');
      } finally {
        setIsLoading(false);
      }
    };

    fetchQualificationList();
  }, [refetchData]);
  const handleOpen = () => {
    setOpenModel(true);
  };

  const handleDelete = (qualification: StaffQualificationType) => {
    setSelectedQualification(qualification);
    setDeleteQualification(true);
  };
  const handleEdit = (qualification: StaffQualificationType) => {
    console.log(qualification, 'table');
    setSelectedQualification(qualification);
    setEditModel(true);
  };

  const actions = useMemo(
    () => [
      {
        key: 'edit',
        text: 'View & Edit',
        action: handleEdit,
        mode: 'edit',
        disable: (row: StaffQualificationType) => row.status === 'Rejected',
      },
      {
        key: 'resubmit',
        text: 'Check & Resubmit',
        action: () => console.log('resubmit'),
        mode: 'resubmit',
        disable: (row: StaffQualificationType) => row.status !== 'Rejected',
      },
      {
        key: 'update',
        text: 'Update Qualification',
        action: () => console.log('update'),
        mode: 'update',
        disable: (row: StaffQualificationType) =>
          row.status !== 'NeedsApproval',
      },
      {
        key: 'delete',
        text: 'Delete',
        action: handleDelete,
        mode: 'delete',
        disable: (row: StaffQualificationType) =>
          row.status === 'NeedsApproval',
      },
    ],
    [],
  );

  const renderQualifications = () => {
    if (!qualificationList.length && isStaff) {
      return (
        <Box>
          <InfoBox
            className="mt-6"
            subtitle="No Qualifications"
            buttonLabel="Add Qualifications"
            onClick={handleOpen}
          />
        </Box>
      );
    }

    return (
      <div className="mt-7">
        <CommonTable<StaffQualificationType>
          columns={StaffQualificationColumns}
          data={qualificationList}
          idKey={
            'tblStaffQualificationDetailsId' as keyof StaffQualificationType
          }
          page={page}
          rowsPerPage={100}
          totalRows={qualificationList.length}
          handleAdd={handleOpen}
          actions={actions}
          isBulkAction={false}
          buttonText="Add"
        />
      </div>
    );
  };

  return (
    <div>
      <div className="flex justify-between w-full items-center">
        <h3 className="text-xl font-semibold">Qualifications</h3>

        <button
          onClick={handleOpen}
          disabled={isLoading}
          className="btn btn-medium !rounded-xl btn-light"
        >
          Add
        </button>
      </div>
      {isLoading ? (
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      ) : (
        renderQualifications()
      )}

      {openModel && (
        <AddStaffQualification
          open={openModel}
          onClose={() => setOpenModel(false)}
        />
      )}

      <DeleteStaffQualificationDialog
        open={deleteQualification}
        onClose={() => setDeleteQualification(false)}
        qualificationId={selectedQualification?.tblStaffQualificationDetailsId}
        staffDetails={staffDetails}
      />
      {editModel && (
        <EditStaffQualification
          open={editModel}
          onClose={() => setEditModel(false)}
          qualification={selectedQualification}
          staffDetails={staffDetails}
        />
      )}
    </div>
  );
};

export default StaffQualificationList;

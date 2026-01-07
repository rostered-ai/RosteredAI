import React, { useEffect, useRef, useState } from 'react';

import ApprovedIcon from '@/assets/approve-leave.svg';
import EditIcon from '@/assets/blueEdit.svg';
import markJohn from '@/assets/markJohn.png';
import PendingIcon from '@/assets/pending-leave.svg';
import DeclinedIcon from '@/assets/unavailability-request-icons/declineRequest.svg';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import {
  Calendarevents,
  StaffUnavailability,
} from '@/types/unavailability-request-types';

import UnavailabilityDetail from '../components/myunavailability-details';
import { EditUnavailability } from './edit-unavailability';
import { useDeleteUnavailibity } from '../api/delete-unavailability';
import { toast } from 'react-toastify';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { getStaffAI } from '@/lib/auth';

interface AddUnavailabilityRequestFormProps {
  open: boolean;
  data: StaffUnavailability | null;
  onClose: () => void;
  openTabIndex?: number;
}
interface TabItem {
  label: string;
}
export const ViewUnavailability: React.FC<
  AddUnavailabilityRequestFormProps
> = ({ open, onClose, data, openTabIndex = 0 }) => {
  const [tab, setTab] = useState<number>(openTabIndex);
  const [localEventData, setLocalEventData] = useState<Calendarevents[]>([]);
  const [editUnavailabilityOpen, setEditUnavailabilityOpen] =
    useState<boolean>(false);
  const { setRefetchData } = useRefetchData();
  const [dialogMode, setDialogMode] = useState<string>('');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const employee = getStaffAI();
  const [SelectedSingleData, setSelectedSingleData] = useState<any>([]);
  const handleClose = () => {
    setTab(0);
    setEditUnavailabilityOpen(false);

    onClose();
  };

  useEffect(() => {
    if (open) {
      setTab(openTabIndex);
    }
  }, [open, openTabIndex]);
  const DeleteUnavailibility = useDeleteUnavailibity({
    mutationConfig: {
      onSuccess: () => {
        toast.success('Request deleted successfully.');
        onClose();
        setRefetchData();
      },
    },
  });
  const handleDeleteRequest = () => {
    DeleteUnavailibility.mutate({
      data: {
        tblStaffUnavailabilityId: data?.staffUnavailabilityId.toString(),
        isDeleted: true,
        modifiedBy: employee?.id,
      },
    });
  };
  const handleCloseOutside = () => {
    handleClose();
  };
  function formatDate(start: string): string {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    };
    if (!start) return '';

    const startDate = new Date(start);

    if (isNaN(startDate.getTime())) return '';

    const startStr = startDate.toLocaleDateString('en-US', options);

    return `${startStr}`;
  }

  //   useEffect(() => {
  //     refetch();
  //   }, []);

  const tabs: TabItem[] = [{ label: 'Unavailability Details' }];

  const handleDialogOpen = (mode: string) => {
    setDialogMode(mode);
    setSelectedSingleData(data);
    setModalOpen(true);
  };

  const renderActions = () => {
    if (data?.status.toLowerCase() === 'pending') {
      return [
        {
          label: '',
          icon: EditIcon,
          onClick: () => setEditUnavailabilityOpen(true),
          variant: 'light' as const,
        },

        {
          label: 'Delete Unavailability',
          onClick: handleDeleteRequest,
          variant: 'danger' as const,
        },
      ];
    } else {
      return [
        {
          label: 'Delete Unavailability',
          onClick: handleDeleteRequest,
          variant: 'danger' as const,
        },
      ];
    }
  };

  return (
    <>
      <PrimaryOffCanvas
        open={open}
        prevNextButton={true}
        onClose={handleCloseOutside}
        title="1 Out of 56"
        width="lg"
        side="right"
        actions={renderActions()}
      >
        <>
          <div className="attendance-popup-request-date md:hidden bg-white">
            <p>
              Unavailability Request Created on{' '}
              {formatDate(data?.createdDate ?? '')}
            </p>
          </div>
          <div className="attendance-popup-header bg-white flex flex-wrap">
            <div className="attendance-popup-user-img">
              <img src={markJohn} alt="User" />
            </div>
            <div className="attendance-popup-user-info">
              <div className="attendance-popup-user-name-status flex flex-col md:flex-row  flex-wrap">
                <h5 className="attendance-popup-user-name">
                  {data?.firstName} {data?.lastName}
                </h5>
                {data?.status.toLowerCase() === 'pending' && (
                  <span className="attendance-popup-request-status request-status-pending">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M18.6091 11.1667H16.1666C15.2457 11.1667 14.4999 10.4208 14.4999 9.5V5.82833C13.2774 5.32917 11.8791 5.17417 10.4141 5.51917C7.90406 6.11 5.92406 8.185 5.4524 10.72C4.66323 14.9642 7.89906 18.6667 11.9999 18.6667C15.6816 18.6667 18.6666 15.6817 18.6666 12C18.6666 11.7175 18.6432 11.44 18.6091 11.1667ZM14.8657 14.6625L11.1674 12.36V6.99917H12.8341V11.4367L15.7507 13.2492L14.8657 14.6625ZM21.9999 3.66667V7.83333C21.9999 8.75417 21.2541 9.5 20.3332 9.5H16.1666V7.83333H19.1966C17.4249 4.77417 13.9316 3.10083 10.2791 3.84083C6.9799 4.50917 4.36323 7.21167 3.7924 10.53C2.89156 15.7708 6.9224 20.3333 11.9991 20.3333C12.3224 20.3333 12.6491 20.315 12.9716 20.2775L13.1632 21.9325C12.7774 21.9775 12.3857 22 11.9991 22C5.9324 22 1.1099 16.5683 2.13906 10.3125C2.78823 6.36583 5.83156 3.115 9.73656 2.25C13.9766 1.31083 18.0882 3.0825 20.3332 6.4775V3.66583H21.9999V3.66667ZM15.8499 19.3925L16.6216 20.87C16.0841 21.1508 15.5191 21.3825 14.9416 21.56L14.4516 19.9667C14.9316 19.8192 15.4024 19.6267 15.8499 19.3925ZM20.3332 12H21.9999C21.9999 12.6067 21.9449 13.215 21.8366 13.8075L20.1974 13.5083C20.2874 13.0133 20.3332 12.5067 20.3332 12ZM18.2266 17.5383L19.4716 18.6467C19.0691 19.0992 18.6224 19.5167 18.1466 19.8875L17.1224 18.5725C17.5191 18.2642 17.8907 17.9158 18.2266 17.5383ZM19.7916 14.9617L21.3491 15.5558C21.1349 16.1175 20.8666 16.6667 20.5516 17.1867L19.1257 16.3225C19.3891 15.8883 19.6132 15.4308 19.7916 14.9617Z"></path>
                    </svg>
                    <span className="hidden md:block">Pending Request</span>{' '}
                    <span className="md:hidden">Pending</span>
                  </span>
                )}
                {data?.status.toLowerCase() === 'approved' && (
                  <span className="attendance-popup-request-status request-status-approved ">
                    <img  src={ApprovedIcon} alt="" />
                    <span className="hidden md:block">
                      Approved Request
                    </span>{' '}
                    <span className="md:hidden">Approved</span>
                  </span>
                )}
                {data?.status.toLowerCase() === 'declined' && (
                  <span className="attendance-popup-request-status request-status-declined">
                    <img src={DeclinedIcon} alt="" />
                    <span className="hidden md:block">
                      Declined Request
                    </span>{' '}
                    <span className="md:hidden">Declined</span>
                  </span>
                )}
              </div>
              <p className="attendance-popup-user-details hidden md:block">
                Koala's Diploma @ Brisbane CBD Day Care
              </p>
            </div>
            <div className="attendance-popup-request-info hidden md:block">
              <p>
                Unavailability Request <br />
                Created on {formatDate(data?.createdDate ?? '')}
              </p>
            </div>
          </div>
          <div className="attendance-popup-tab-container bg-white">
            <div className="inner-tabs-btn-group">
           
              {tabs ? (
                <div className="inner-tabs-list-container">
                  <div className="inner-tabs-list scrollbar-hide">
                    {tabs.map((tabItem, index) => (
                      <button
                        key={index}
                        className={`inner-tab-btn ${
                          tab === index ? 'active' : ''
                        }`}
                        onClick={() => setTab(index)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          {tabItem.label}
                          {index === 1 && (
                            <div className="events-count">
                              {localEventData.length || 1}
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <h2 className="sub-page-title">No Tabs Available</h2>
              )}

            </div>
          </div>

          {tab === 0 && data && <UnavailabilityDetail data={data} />}
        </>
      </PrimaryOffCanvas>
      <EditUnavailability
        open={editUnavailabilityOpen}
        onClose={() => setEditUnavailabilityOpen(false)}
        onCloseSubmitted={handleClose}
        data={data}
      />
    </>
  );
};

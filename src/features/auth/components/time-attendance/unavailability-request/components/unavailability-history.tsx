import React, { useEffect, useState } from 'react';
import { useGetStaffUnavailability } from '../api/history-unavailability';
import { StaffUnavailability } from '@/types/unavailability-request-types';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { unavailabilityHistoryColumnOptions } from '../utils/unavailability-request-columns';
import { Spinner } from '@/components/ui/spinner';

const UnavailabilityHistory: React.FC<{
  unavailabilityData: StaffUnavailability;
}> = ({ unavailabilityData }) => {
  const [historyData, setHistoryData] = useState<StaffUnavailability[]>([]);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] =
    useState<keyof StaffUnavailability>('createdDate');
  // const user = getUserAI();
  const queryParams = {
    TblStaffId: unavailabilityData?.staffId,
  };

  const { data, isLoading, error, refetch } = useGetStaffUnavailability({
    queryParams,
    queryConfig: {
      onSuccess: (data: any) => {},
      onError: () => {},
    } as any,
  });
  //   useEffect(() => {
  //     refetch();
  //   }, []);
  useEffect(() => {
    refetch();

    if (data) {
      setHistoryData(data?.staffUnavailabilities || []);
      console.log(data, 'history data');
    }
    if (error) {
      setHistoryData([]);
    }
  }, [data, error]);

  const handleRequestSort = (property: keyof StaffUnavailability) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  return (
    <div className="unavailability-details-tab">
      <h5 className="unavailability-details-tab-title">
        Unavailability History
      </h5>
      {isLoading ? (
        <Spinner />
      ) : (
        <CommonTable<StaffUnavailability>
          columns={unavailabilityHistoryColumnOptions}
          data={historyData}
          idKey={'staffUnavailabilityId' as keyof StaffUnavailability}
          page={1}
          rowsPerPage={50}
          totalRows={100}
          order={order}
          orderBy={orderBy}
          onRequestSort={handleRequestSort}
        />
      )}{' '}
    </div>
  );
};

export default UnavailabilityHistory;

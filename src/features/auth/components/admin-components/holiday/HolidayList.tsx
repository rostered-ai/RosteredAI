import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { HolidayListProps } from './type';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { holidayDatesColumns } from './HolidayDatesColumns';

export const HolidayList = ({
  open,
  onClose,
  holidayDetails,
}: HolidayListProps) => {
  return (
    <PrimaryOffCanvas
      title={holidayDetails?.templateName || 'Holidays '}
      subTitle={`${holidayDetails?.countryStateDetails?.stateName} - ${holidayDetails?.countryStateDetails?.countryName} Holiday`}
      width="480px"
      side="right"
      open={open}
      onClose={() => onClose()}
    >
      <CommonTable
        columns={holidayDatesColumns}
        data={holidayDetails?.holidayDateLists ?? []}
        idKey="holidayName"
        page={1}
        rowsPerPage={100}
        totalRows={holidayDetails?.holidayDateLists.length ?? 0}
        hidePagination={true}
      />
    </PrimaryOffCanvas>
  );
};

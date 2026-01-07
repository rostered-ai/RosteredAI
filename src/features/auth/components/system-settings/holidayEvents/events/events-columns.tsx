import { EventList } from '../type';
import { formatLeaveDates } from '../../../staff-components/leave&unavailability/unavailability/UnavailablityColumns';
import LocationAreaList from '../../../contract/documentTemplate/LocationAreaList';

export const eventsColumnsOption: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: EventList) => JSX.Element | string;
}[] = [
  {
    id: 'eventName',
    label: 'Event Name',
    sortable: true,
    customRender: (row) => {
      return <span className="wrap-text">{row?.eventName || '-'}</span>;
    },
  },
  {
    id: 'startDate',
    label: 'Date',
    sortable: true,
    customRender: (row) =>
      formatLeaveDates(row?.startDate, row?.endDate) || '-',
  },
  {
    id: 'areaLocation',
    label: 'Area/Location',
    sortable: true,
    customRender: (row) => (
      <div className="overflow-hidden lg:w-full w-36">
        <LocationAreaList locationArea={row.locations} />
      </div>
    ),
  },
];

import { AssignedTo } from '../permissions/Manage Permissions/ManagePermissionColumn';
import { LocationGroupRowItem } from './type';

export const LocationGroupColumn = [
  {
    id: 'groupName' as keyof LocationGroupRowItem,
    label: 'Name',
    sortable: true,
    customRender: (row: LocationGroupRowItem) => <p>{row.groupName}</p>,
  },
  {
    id: 'description' as keyof LocationGroupRowItem,
    label: 'Description',
    sortable: true,
    customRender: (row: LocationGroupRowItem) => <p>{row.description}</p>,
  },
  {
    id: 'locations' as keyof LocationGroupRowItem,
    label: 'Locations',
    sortable: true,
    customRender: (row: LocationGroupRowItem) => (
      <p>{row?.locations?.length}</p>
    ),
  },
  {
    id: 'assignedTo' as keyof LocationGroupRowItem,
    label: 'Assigned To',
    sortable: false,
    customRender: (row: LocationGroupRowItem) => (
      <AssignedTo count={row.staffCount} roleId={row.groupId} />
    ),
  },
];

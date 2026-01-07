import HolidayEventsForm from './HolidayEventsForm';
import SystemSettingHeader from './system-setting-header';

interface HolidayEventsProps {
  tenantLocationId?: string;
}
export const HolidayEvents = ({
  tenantLocationId = '',
}: HolidayEventsProps) => {
  return (
    <HolidayEventsForm tenantLocationId={tenantLocationId}>
      <SystemSettingHeader title="Public Holidays & Events" />
    </HolidayEventsForm>
  );
};

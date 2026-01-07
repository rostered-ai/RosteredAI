import HolidayEventsForm from '../../system-settings/holidayEvents/HolidayEventsForm';

const HolidayAndEvents = ({
  tenantLocationId,
}: {
  tenantLocationId: string;
}) => {
  return (
    <HolidayEventsForm
      className="!p-0 !m-0 relative z-0"
      tenantLocationId={tenantLocationId}
    />
  );
};

export default HolidayAndEvents;

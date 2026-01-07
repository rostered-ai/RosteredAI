import { useStaff } from '../reuseablestores';
import StaffQualificationList from './StaffQualificationList';

const StaffQualification = ({ isStaff = false }: { isStaff?: boolean }) => {
  const { staffDetails } = useStaff();
  return (
    <StaffQualificationList isStaff={isStaff} staffDetails={staffDetails} />
  );
};

export default StaffQualification;

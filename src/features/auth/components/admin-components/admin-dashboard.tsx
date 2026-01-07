/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import SettingsIcon from '@/assets/AdminSetting.svg';
import ManageOrgIcon from '@/assets/manageOrg.svg';
import { InfoCard } from '@/components/ui/info-card';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const infodata = [
    {
      title: 'Manage Organisation',
      icon: ManageOrgIcon,
      to: '/admin/manage-organisation',
    },
    {
      title: 'Settings',
      icon: SettingsIcon,
      to: '/admin/settings',
    },
  ];
  return (
    <Stack direction="row" gap={'30px'}>
      {infodata.map((i) => (
        <div
          key={i.title}
          onClick={() => navigate(i.to)}
          className="cursor-pointer"
        >
          <InfoCard title={i.title} icon={i.icon} />
        </div>
      ))}
    </Stack>
  );
};

export default AdminDashboard;

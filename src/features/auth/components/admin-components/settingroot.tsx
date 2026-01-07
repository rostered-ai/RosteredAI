import { useNavigate } from 'react-router-dom';

import ManageUserIcon from '@/assets/ManageUserIcon.svg';
import SystemMessagesIcon from '@/assets/SystemMessagesIcon.svg';
import SystemAwardsIcon from '@/assets/SystemAwardIcon.svg';

import { ContentLayout } from '@/components/layouts';
import { InfoCard } from '@/components/ui/info-card';

const infoCards = [
  { title: 'Manage Users', icon: ManageUserIcon, route: '/admin/manage-user' },
  {
    title: 'System Messages',
    icon: SystemMessagesIcon,
    route: '/admin/system-messages',
  },
  {
    title: 'Qualifications Templates',
    icon: SystemMessagesIcon,
    route: '/admin/qualifications-templates',
  },
  {
    title: 'Holiday Templates',
    icon: SystemMessagesIcon,
    route: '/admin/holiday-templates',
  },
  {
    title: 'Manage Awards',
    icon: SystemAwardsIcon,
    route: '/admin/manage-awards',
  },
];

export const SettingRoot = () => {
  const navigate = useNavigate();

  return (
    <ContentLayout title="Settings">
      <div className="flex flex-wrap gap-4 cursor-pointer">
        {infoCards.map((card, index) => (
          <div key={index} onClick={() => navigate(card.route)}>
            <InfoCard title={card.title} icon={card.icon} />
          </div>
        ))}
      </div>
    </ContentLayout>
  );
};

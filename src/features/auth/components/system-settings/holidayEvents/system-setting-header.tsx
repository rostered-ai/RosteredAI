import { useNavigate } from 'react-router-dom';
import { ChevronRight } from '@mui/icons-material';
import SystemSettingMenu from './system-setting-menu';

const SYSTEM_SETTINGS_PATH = '/app/system-settings';

interface SystemSettingHeaderProps {
  title?: string;
  children?: React.ReactNode;
  className?: string;
}

const SystemSettingHeader = ({
  title = '',
  children,
  className = '',
}: SystemSettingHeaderProps) => {
  const navigate = useNavigate();
  return (
    <div className={className ?? ''}>
      <div className="comman_header">
        <div className="flex items-center text-xs gap-1">
          <button type="button" onClick={() => navigate(SYSTEM_SETTINGS_PATH)}>
            Settings
          </button>
          <ChevronRight className="w-4 h-4" />
          <button type="button">{title}</button>
        </div>
      </div>
      <SystemSettingMenu title={title} />
      {children && <div>{children}</div>}
    </div>
  );
};

export default SystemSettingHeader;

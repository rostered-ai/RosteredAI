import { Box } from '@mui/material';
import React, { useState, ReactNode, useRef, useEffect } from 'react';

// Define types for our props
interface TabItem {
  label: string;
  content: ReactNode;
}

interface ButtonConfig {
  label: string;
  variant:
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'light-primary'
  | 'outline-secondary';
  onClick: () => void;
}

interface ReusableTabLayoutProps {
  tabs?: TabItem[];
  title?: string;
  buttons?: ButtonConfig[];
  defaultTab?: number;
  className?: string;
  titleComponent?: ReactNode;
  onTabChange?: (event: React.SyntheticEvent, newValue: number) => void;
  tabNavigationRef?: React.MutableRefObject<((tabIndex: number) => void) | null>;
  // activeTab: string;
}

const LOCAL_STORAGE_TAB_KEY = 'EDIT_LOCATION_ACTIVE_TAB';

export const LocationFormLayout: React.FC<ReusableTabLayoutProps> = ({
  tabs,
  title,
  buttons,
  defaultTab = 0,
  className = '',
  titleComponent,
  onTabChange,
  tabNavigationRef
  // activeTab,
}) => {
  const [selectedTab, setSelectedTab] = useState(() => {
    if (window.location.pathname !== '/app/edit-location') {
      localStorage.setItem(LOCAL_STORAGE_TAB_KEY, '0');
      return 0;
    }
    const stored = localStorage.getItem(LOCAL_STORAGE_TAB_KEY);
    return stored ? parseInt(stored, 10) : defaultTab;
  });
  // On unmount, reset tab index to 0 in localStorage
  useEffect(() => {
    return () => {
      if (window.location.pathname !== '/app/edit-location') {
        localStorage.setItem(LOCAL_STORAGE_TAB_KEY, '0');
      }
    };
  }, []);
  const [showArrows, setShowArrows] = useState(false);
  const [activeArrow, setActiveArrow] = useState('right');
  const tabsContainerRef = useRef<HTMLDivElement>(null);

  const navigateToTab = (tabIndex: number) => {
    if (tabs && tabIndex >= 0 && tabIndex < tabs.length) {
      setSelectedTab(tabIndex);
      localStorage.setItem(LOCAL_STORAGE_TAB_KEY, tabIndex.toString());
    }
  };

  const navigateToNextTab = () => {
    if (tabs && selectedTab < tabs.length - 1) {
      const nextTab = selectedTab + 1;
      navigateToTab(nextTab);
    }
  };

  useEffect(() => {
    if (tabNavigationRef) {
      tabNavigationRef.current = navigateToTab;
    }
  }, [tabNavigationRef]);
  useEffect(() => {
    const checkOverflow = () => {
      if (tabsContainerRef.current) {
        const { scrollWidth, clientWidth } = tabsContainerRef.current;
        setShowArrows(scrollWidth > clientWidth);
      }
    };

    checkOverflow();

    // Add window resize listener
    window.addEventListener('resize', checkOverflow);

    // setSelectedTab(0);
    return () => {
      window.removeEventListener('resize', checkOverflow);
    };
  }, [tabs]);

  const scrollLeft = () => {
    if (tabsContainerRef.current) {
      tabsContainerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
      setActiveArrow('left');
    }
  };

  const scrollRight = () => {
    if (tabsContainerRef.current) {
      tabsContainerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
      setActiveArrow('right');
    }
  };

  const getButtonClass = (variant: ButtonConfig['variant']) => {
    switch (variant) {
      case 'primary':
        return 'btn btn-primary btn-medium';
      case 'secondary':
        return 'btn btn-secondary btn-medium ';
      case 'danger':
        return 'btn btn-medium btn-light-red';
      case 'light-primary':
        return 'btn btn-medium btn-light';
      case 'outline-secondary':
        return 'btn btn-medium btn-outline-secondary';
      default:
        return 'btn btn-medium';
    }
  };

  return (
    <>
      <div className="inner-tabs-btn-group flex-row-reverse">
        <div className="inner-btn-group location-btn-group">
          {buttons?.map((button, index) => (
            <button
              key={index}
              className={getButtonClass(button.variant)}
              onClick={button.onClick}
            >
              {button.label}
            </button>
          ))}
        </div>
        {tabs ? (
          <div className="inner-tabs-list-container"
          >
            <div className="inner-tabs-list scrollbar-hide"
              ref={tabsContainerRef}>

              {tabs.map((tab, index) => (
                <button
                  key={index}
                  className={`inner-tab-btn ${selectedTab === index
                    ? 'active'
                    : ''
                    }`}
                  onClick={(e) => { navigateToTab(index); }}
                >
                  {tab.label}
                </button>
              ))}


            </div>
            {showArrows && (
              <div className="flex inner-tabs-scroll-btn-group">
                <button
                  onClick={scrollLeft}
                  className={`scroll-arrow ${activeArrow === 'left'
                    ? ''
                    : 'disabled'
                    }`}
                >
                  <svg width="8" height="12" viewBox="0 0 8 12" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M7.41 10.59L2.83 6L7.41 1.41L6 0L0 6L6 12L7.41 10.59Z" /></svg>
                </button>
                <button
                  onClick={scrollRight}
                  className={`scroll-arrow ${activeArrow === 'right'
                    ? ''
                    : 'disabled'
                    }`}
                >
                  <svg width="8" height="12" viewBox="0 0 8 12" fill="currentColor" xmlns="http://www.w3.org/2000/svg" ><path d="M0.59 10.59L5.17 6L0.59 1.41L2 0L8 6L2 12L0.59 10.59Z" /></svg>
                </button>
              </div>
            )}
          </div>
        ) : (
          <h2 className="sub-page-title">{title}</h2>
        )}

      </div>

      {tabs && <div className='inner-tabs-container location-has-sticky'>{tabs[selectedTab]?.content}</div>}
      {titleComponent && <div className='inner-tabs-container'>{titleComponent}</div>}
    </>
  );
};

// Add this to your CSS to hide scrollbars
// .scrollbar-hide::-webkit-scrollbar {
//   display: none;
// }

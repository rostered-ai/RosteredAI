/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box } from '@mui/material';
import React, {
  useState,
  ReactNode,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from 'react';

interface TabItem {
  label: string;
  content: ReactNode;
}

export interface StaffFormLayoutHandles {
  handleNext: () => void;
  handleBack: () => void;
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

export interface ReusableTabLayoutProps {
  tabs?: TabItem[];
  title?: string;
  buttons?: ButtonConfig[];
  defaultTab?: number;
  className?: string;
  titleComponent?: ReactNode;
  noIndex?: boolean;

  // activeTab: string;
}
export const StaffFormLayout = forwardRef<
  StaffFormLayoutHandles,
  ReusableTabLayoutProps
>(
  (
    {
      tabs,
      title,
      buttons,
      defaultTab = 0,
      className = '',
      titleComponent,
      noIndex = false,
    },
    ref,
  ) => {
    const [selectedTab, setSelectedTab] = useState(defaultTab);
    const [showArrows, setShowArrows] = useState(false);
    const [activeArrow, setActiveArrow] = useState('right');
    const tabsContainerRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => ({
      handleNext: () => {
        if (selectedTab < (tabs?.length ?? 0) - 1) {
          setSelectedTab(selectedTab + 1);
        }
      },
      handleBack: () => {
        if (selectedTab > 0) {
          setSelectedTab(selectedTab - 1);
        }
      },
    }));
    useEffect(() => {
      // Check if tabs overflow container
      const checkOverflow = () => {
        if (tabsContainerRef.current) {
          const { scrollWidth, clientWidth } = tabsContainerRef.current;
          setShowArrows(scrollWidth > clientWidth);
        }
      };

      checkOverflow();

      // Add window resize listener
      window.addEventListener('resize', checkOverflow);

      setSelectedTab(0);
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
          return 'btn btn-primary btn-medium whitespace-nowrap';
        case 'secondary':
          return 'btn btn-secondary btn-medium ';
        case 'danger':
          return 'btn btn-medium btn-light-red whitespace-nowrap';
        case 'light-primary':
          return 'btn btn-medium btn-light';
        case 'outline-secondary':
          return 'btn btn-medium btn-outline-secondary';
        default:
          return 'btn btn-medium';
      }
    };
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
    useEffect(() => {
      const isMobile = window.innerWidth < 768;
      if (isMobile && tabRefs.current[selectedTab]) {
        tabRefs.current[selectedTab]?.scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    }, [selectedTab]);

    return (
      <>
        <div className="staff-info-tabs">
          {tabs ? (
            <>
              {tabs.map((tab, index) => (
                <button
                  key={index}
                  ref={(el) => (tabRefs.current[index] = el)}
                  className={`staff-info-tab-btn ${
                    selectedTab === index ? 'active' : ''
                  }`}
                  onClick={() => setSelectedTab(index)}
                >
                  {!noIndex && <span className="ml-1">{index + 1}</span>}
                  <span className="ml-1"> {tab.label}</span>
                </button>
              ))}

              {showArrows && (
                <div className="ml-2 flex">
                  <button
                    onClick={scrollLeft}
                    className={`mr-1 flex size-8 items-center justify-center rounded-full focus:outline-none ${
                      activeArrow === 'left'
                        ? 'bg-primaryBlue'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                    style={{ minWidth: '32px' }}
                  >
                    <svg
                      width="8"
                      height="12"
                      viewBox="0 0 8 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M7.41 10.59L2.83 6L7.41 1.41L6 0L0 6L6 12L7.41 10.59Z"
                        fill={activeArrow === 'left' ? '#FFFFFF' : '#333333'}
                      />
                    </svg>
                  </button>
                  <button
                    onClick={scrollRight}
                    className={`flex size-8 items-center justify-center rounded-full focus:outline-none ${
                      activeArrow === 'right'
                        ? 'bg-primaryBlue'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                    style={{ minWidth: '32px' }}
                  >
                    <svg
                      width="8"
                      height="12"
                      viewBox="0 0 8 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M0.59 10.59L5.17 6L0.59 1.41L2 0L8 6L2 12L0.59 10.59Z"
                        fill={activeArrow === 'right' ? '#FFFFFF' : '#333333'}
                      />
                    </svg>
                  </button>
                </div>
              )}
            </>
          ) : (
            <h2 className="flex-1 text-lg font-medium">{title}</h2>
          )}
        </div>

        {tabs && (
          <div className="staff-info-tabs-container">
            {tabs[selectedTab]?.content}
          </div>
        )}
        {titleComponent && (
          <div className="staff-info-tabs-container">{titleComponent}</div>
        )}
      </>
    );
  },
);

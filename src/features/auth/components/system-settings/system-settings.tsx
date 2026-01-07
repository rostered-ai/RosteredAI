import TableTitle from '@/components/ui/table-title/table-title';
import React, { useRef, useState, useEffect } from 'react';
import { SYSTEM_SETTINGS_TABS } from '@/constants/system-settings-tabs';
import qualificationIcon from '@/assets/system-settings/qualification-icon.svg';
import breakRuleIcon from '@/assets/system-settings/break-rules-icon.svg';
import dropdownIcon from '@/assets/system-settings/dropdown-icon.svg';
import allBreakIcon from '@/assets/system-settings/all-breaks-icon.svg';
import searchStaff from '@/assets/SearchStaff.svg';
import publicIcon from '@/assets/system-settings/public-holiday-icon.svg';
import shiftIcon from '@/assets/system-settings/shift-feedback-icon.svg';
import preshiftIcon from '@/assets/system-settings/preshift-feedback-icon.svg';
import leavePermission from '@/assets/system-settings/leave-permission.svg';
import managePermission from '@/assets/system-settings/manage-permission.svg';
import rosterPermission from '@/assets/system-settings/roster-permission.svg';
import timeSheetPermission from '@/assets/system-settings/time-sheet-icon.svg';
import locationGroup from '@/assets/system-settings/location-group-icon.svg';
import autoApproveIcon from '@/assets/system-settings/auto-approve-icon.svg';
import remoteClock from '@/assets/system-settings/remote-shift-icon.svg';
import clockInOut from '@/assets/system-settings/shift-icon.svg';
import payManage from '@/assets/system-settings/pay-manage-icon.svg';
import unavailabilityIcon from '@/assets/system-settings/unavailability-icon.svg';
import defaultUnavailabityIcon from '@/assets/system-settings/default-unavailability-icon.svg';
import leaveAutofill from '@/assets/system-settings/leve-autofill-icon.svg';
import notificationIcon from '@/assets/system-settings/notification-icon.svg';
import smsIcon from '@/assets/system-settings/sms-icon.svg';
import shifquestionIcon from '@/assets/system-settings/shift-question.svg';
import featureManage from '@/assets/system-settings/feature-manage.svg';
import integrationIcon from '@/assets/system-settings/integration.svg';
import customFieldIcon from '@/assets/system-settings/custom-fields.svg';
import apiDocIcon from '@/assets/system-settings/api-doc.svg';
import payCheckIcon from '@/assets/system-settings/pay-checks.svg';

import { cn } from '@/utils/cn';
import { InputAdornment, TextField } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export const Systemsettings = () => {
  const sectionRefs = useRef<{ [key: string]: HTMLElement | null }>({});
  const contentRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Mobile state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(true);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

  const scrollToSectionSmart = (sectionName: string) => {
    setActiveTab(sectionName);
    const ref = sectionRefs.current[sectionName];
    const contentContainer = contentRef.current;

    if (ref && contentContainer) {
      const searchBar = contentContainer.querySelector(
        '.sticky.top-0',
      ) as HTMLElement;
      const searchBarHeight = searchBar ? searchBar.offsetHeight + 30 : 80;

      const sectionTop = ref.offsetTop;
      const sectionHeight = ref.offsetHeight;
      const currentScroll = contentContainer.scrollTop;
      const containerHeight = contentContainer.clientHeight;

      const sectionStartVisible = sectionTop - currentScroll;
      const sectionEndVisible = sectionTop + sectionHeight - currentScroll;

      if (sectionStartVisible >= 0 && sectionStartVisible < 150) {
        const extraScroll = 80;
        contentContainer.scrollTo({
          top: currentScroll + extraScroll,
          behavior: 'smooth',
        });
      } else {
        contentContainer.scrollTo({
          top: sectionTop - searchBarHeight,
          behavior: 'smooth',
        });
      }
    }
  };

  // Mobile menu select handler
  const handleMobileMenuSelect = (section: string) => {
    setSelectedSection(section);
    setActiveTab(section);
    setIsMobileMenuOpen(false);
  };

  // Mobile back to menu handler
  const handleBackToMenu = () => {
    setIsMobileMenuOpen(true);
    setSelectedSection(null);
  };

  // Set up intersection observer for active tab highlighting
  useEffect(() => {
    const contentContainer = contentRef.current;
    if (!contentContainer) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const section = entry.target.getAttribute('data-section');
            if (section) {
              setActiveTab(section);
            }
          }
        });
      },
      {
        root: contentContainer,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0.1,
      },
    );

    Object.values(sectionRefs.current).forEach((ref) => {
      if (ref) {
        observer.observe(ref);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const settingsList = [
    {
      section: 'All',
      items: [
        {
          name: 'Public Holidays & Events',
          path: '/app/system-settings/public-holidays-events',
          icon: publicIcon,
        },
        {
          name: 'Shift feedback',
          path: '/permissions',
          icon: shiftIcon,
        },
        {
          name: 'Per-shift costs for salaried staff',
          path: '/shift-breaks',
          icon: preshiftIcon,
        },
        {
          name: 'View all general settings',
          path: '/qualifications',
          icon: allBreakIcon,
        },
      ],
    },
    {
      section: 'Permissions',
      items: [
        {
          name: 'Manage Permissions',
          path: '/app/system-settings/manage-permissions',
          icon: managePermission,
        },
        {
          name: 'Employee timesheet permissions',
          path: '/permissions/employee-timesheet-permissions',
          icon: timeSheetPermission,
        },
        {
          name: 'Employee roster permissions',
          path: '/permissions/employee-roster-permissions',
          icon: rosterPermission,
        },
        {
          name: 'Employee leave permissions',
          path: '/permissions/employee-leave-permissions',
          icon: leavePermission,
        },
        {
          name: 'View all permissions settings',
          path: '/permissions/settings',
          icon: allBreakIcon,
        },
      ],
    },
    {
      section: 'Shift Breaks',
      items: [
        {
          name: 'Configure break rules',
          path: '/shift-breaks/configure-break-rules',
          icon: breakRuleIcon,
        },
        {
          name: 'View all breaks settings',
          path: '/shift-breaks/settings',
          icon: allBreakIcon,
        },
      ],
    },
    {
      section: 'Qualifications',
      items: [
        {
          name: 'Setup Qualifications',
          path: '/app/qualifications-list',
          icon: qualificationIcon,
        },
      ],
    },
    {
      section: 'Dropdown Management',
      items: [
        {
          name: 'Setup Dropdowns',
          path: '/dropdown-management/setup-dropdowns',
          icon: dropdownIcon,
        },
      ],
    },
    {
      section: 'Location Group Management',
      items: [
        {
          name: 'Setup Location Group',
          path: '/app/system-settings/location-group',
          icon: locationGroup,
        },
      ],
    },
    {
      section: 'Timesheets',
      items: [
        {
          name: 'Shift auto approval',
          path: '/timesheets/shift-auto-approval',
          icon: autoApproveIcon,
        },
        {
          name: 'Remote clock ins',
          path: '/timesheets/remote-clock-ins',
          icon: remoteClock,
        },
        {
          name: 'Clock in/out rounding',
          path: '/timesheets/clock-in-out-rounding',
          icon: clockInOut,
        },
        {
          name: 'Manage pay periods',
          path: '/timesheets/manage-pay-periods',
          icon: payManage,
        },
        {
          name: 'View all timesheet settings',
          path: '/timesheets/settings',
          icon: allBreakIcon,
        },
      ],
    },
    {
      section: 'Leave',
      items: [
        {
          name: 'Unavailability',
          icon: unavailabilityIcon,
          path: '/leave/unavailability',
        },
        {
          name: 'Default leave behavior',
          icon: defaultUnavailabityIcon,
          path: '/leave/default-leave-behavior',
        },
        {
          name: 'Leave autofill',
          icon: leaveAutofill,
          path: '/leave/autofill',
        },
        {
          name: 'View all leave settings',
          icon: allBreakIcon,
          path: '/leave/settings',
        },
      ],
    },
    {
      section: 'Organisation Notifications',
      items: [
        {
          name: 'Notifications & Tasks',
          icon: notificationIcon,
          path: '/organisation/notifications-tasks',
        },
        {
          name: 'SMS Log',
          icon: smsIcon,
          path: '/organisation/sms-log',
        },
      ],
    },
    {
      section: 'Shift Questions',
      items: [
        {
          name: 'Set up shift questions',
          icon: shifquestionIcon,
          path: '/shift-questions/setup',
        },
        {
          name: 'View all shift question settings',
          icon: allBreakIcon,
          path: '/shift-questions/settings',
        },
      ],
    },
    {
      section: 'Customise & Extend Roastered',
      items: [
        {
          name: 'Feature management',
          icon: featureManage,
          path: '/customise/feature-management',
        },
        {
          name: 'Integrations',
          icon: integrationIcon,
          path: '/customise/integrations',
        },
        {
          name: 'Custom Fields',
          icon: customFieldIcon,
          path: '/customise/custom-fields',
        },
        {
          name: 'API Documentation',
          icon: apiDocIcon,
          path: '/customise/api-documentation',
        },
        {
          name: 'Configure Pay Checks',
          icon: payCheckIcon,
          path: '/customise/pay-checks',
        },
      ],
    },
  ];

  const filteredSettingsList = settingsList.filter((section) =>
    section.section.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const currentSectionData = selectedSection
    ? settingsList.find((s) => s.section === selectedSection)
    : null;

  return (
    <>
      {/* Desktop Header - Hidden on mobile */}
      <div className="hidden md:block">
        <TableTitle
          title="Settings & Configuration"
          subtitle="Make Rostered.ai do what you want."
          buttonText=""
          handleAdd={() => {}}
          showMainButton={false}
          additionalButtons={[]}
        />
      </div>

      {/* Mobile Header - Hidden on desktop */}
      <div className="md:hidden bg-white  p-4">
        <div className="flex items-center text-xs gap-1 ">
          <button onClick={() => navigate('/')}>Dashboard</button>
          <ChevronRight className="w-4 h-4" />
          <button>Settings</button>
        </div>
      </div>

      {/* Desktop Layout - Hidden on mobile/tablet */}
      <div className="hidden md:flex p-4 gap-6 h-[calc(100vh-200px)]">
        {/* Sidebar with independent scroll */}
        <div className="min-w-[350px] overflow-y-auto scrollbar-hide">
          <ul>
            {SYSTEM_SETTINGS_TABS.map((item, index) => (
              <li key={item}>
                <button
                  onClick={() => scrollToSectionSmart(item)}
                  className={cn(
                    'details-sidebar-link',
                    activeTab === item ? 'active' : '',
                  )}
                >
                  <span className="details-sidebar-title font-medium">
                    {item}
                  </span>
                  <span className="details-sidebar-arrow">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M2.19535 5.84545L3.13802 4.90478L8.00002 9.76412L12.862 4.90479L13.8047 5.84812L8.94269 10.7048C8.69265 10.9547 8.35357 11.0952 8.00002 11.0952C7.64647 11.0952 7.30739 10.9547 7.05735 10.7048L2.19535 5.84545Z"
                        fill={activeTab === item ? '#01ADEF' : '#6B7280'}
                      ></path>
                    </svg>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Main content with independent scroll */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto scrollbar-hide relative"
        >
          <div className="flex flex-col gap-4">
            {/* Sticky search bar */}
            <div className="sticky top-0 bg-white py-4 z-10 border-gray-200">
              <div className="form-group small-input filter-search !max-w-[380px]">
                <TextField
                  placeholder="Search Setting"
                  type="text"
                  color="info"
                  variant="outlined"
                  fullWidth
                  value={searchQuery}
                  onChange={handleSearchChange}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end" className="cursor-pointer">
                        <img alt="search" src={searchStaff} />
                      </InputAdornment>
                    ),
                  }}
                />
              </div>
            </div>

            {/* Settings sections */}
            <div className="pb-8">
              {filteredSettingsList.map((section, index) => (
                <div
                  key={section.section}
                  ref={(el) => (sectionRefs.current[section.section] = el)}
                  data-section={section.section}
                  className="border-b border-gray-200 pb-8 pt-6 first:pt-1"
                >
                  <p
                    className={`text-xl font-semibold text-gray-900 mb-6 ${section.section === 'All' ? 'hidden' : ''}`}
                  >
                    {section.section}
                  </p>
                  <div className="flex gap-6 flex-wrap">
                    {section.items.map((item) => (
                      <div
                        key={item.name}
                        className="flex flex-col w-[160px] gap-3 cursor-pointer group"
                        onClick={() => {
                          navigate(item.path);
                        }}
                      >
                        <div className="border border-gray-300 h-[130px] flex items-center justify-center rounded-xl group-hover:border-primaryBlue transition-all duration-200">
                          <img src={item.icon} alt={item.name} />
                        </div>
                        <p className="text-base text-center">{item.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile/Tablet Layout - Hidden on desktop */}
      <div className="md:hidden">
        {/* Mobile Menu View */}
        {isMobileMenuOpen && (
          <div className="bg-white min-h-screen">
            <div className="p-4">
              <ul className="space-y-2">
                {SYSTEM_SETTINGS_TABS.map((item) => (
                  <li key={item}>
                    <button
                      onClick={() => handleMobileMenuSelect(item)}
                      className="w-full flex items-center justify-between px-4 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left"
                    >
                      <span className="font-medium text-gray-900">{item}</span>
                      <span className="details-sidebar-arrow">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M2.19535 5.84545L3.13802 4.90478L8.00002 9.76412L12.862 4.90479L13.8047 5.84812L8.94269 10.7048C8.69265 10.9547 8.35357 11.0952 8.00002 11.0952C7.64647 11.0952 7.30739 10.9547 7.05735 10.7048L2.19535 5.84545Z"
                            fill={activeTab === item ? '#01ADEF' : '#6B7280'}
                          ></path>
                        </svg>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Mobile Content View */}
        {!isMobileMenuOpen && selectedSection && currentSectionData && (
          <div className="bg-white min-h-screen">
            {/* Sticky Header with Back Button */}
            <div className="sticky top-0 mx-2 z-10">
              <button
                onClick={handleBackToMenu}
                className="w-full flex items-center justify-between px-4 py-6 details-sidebar-link active"
              >
                <span className="font-medium details-sidebar-title text-primaryBlue">
                  {selectedSection}
                </span>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M5 7.5L10 12.5L15 7.5"
                    stroke="#01ADEF"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {/* Section Title */}
            <div className="p-4 bg-white">
              <h2 className="text-base font-semibold ">{selectedSection}</h2>
            </div>

            {/* Settings Cards */}
            <div className="p-4 ">
              <div className="space-y-5">
                {currentSectionData.items.map((item) => (
                  <div
                    key={item.name}
                    onClick={() => navigate(item.path)}
                    className="flex items-center gap-3  bg-white rounded-lg hover:border-blue-500 transition-colors cursor-pointer"
                  >
                    <div className="border border-gray-300 w-16 h-16  flex justify-center items-center rounded-xl group-hover:border-primaryBlue transition-all duration-200">
                      <img
                        src={item.icon}
                        alt={item.name}
                        className="w-9 h-9"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {item.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

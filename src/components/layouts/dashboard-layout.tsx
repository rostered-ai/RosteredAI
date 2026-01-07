import { InputAdornment, TextField } from '@mui/material';
import React, { createContext, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { NavLink, useNavigate, useNavigation } from 'react-router-dom';

import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer';
import { usePermissionContext } from '@/context/permission-context';
import { loginUserDetails } from '@/features/auth/authslice';
import {
  uerLocationDetails,
  userPaperlessStaff,
  useSwitchTabs,
} from '@/features/auth/components/staff-components/reuseablestores';
import { ROLES } from '@/lib/authorization';
import { navigation } from '@/navigation/navigation';
import { cn } from '@/utils/cn';

import searchStaff from '/src/assets/SearchStaff.svg';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown';

import Styles from './dashboard-layout.module.css';
import UserSwitch from './dashboardComponent/UserSwitch';

const Logo = () => {
  return (
    <div className="frame26086179-logo sidebar-logo">
      <img
        src="/assets/logo.svg"
        alt="Vector1StrokeI2536"
        className="frame26086179-vector1-stroke m-auto"
        width="146"
        height="63"
      />
    </div>
  );
};

const Progress = () => {
  const { state, location } = useNavigation();

  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setProgress(0);
  }, [location?.pathname]);

  useEffect(() => {
    if (state === 'loading') {
      const timer = setInterval(() => {
        setProgress((oldProgress) => {
          if (oldProgress === 100) {
            clearInterval(timer);
            return 100;
          }
          const newProgress = oldProgress + 10;
          return newProgress > 100 ? 100 : newProgress;
        });
      }, 300);

      return () => {
        clearInterval(timer);
      };
    }
  }, [state]);

  if (state !== 'loading') {
    return null;
  }

  return (
    <div
      className="fixed left-0 top-0 h-1 bg-blue-500 transition-all duration-200 ease-in-out"
      style={{ width: `${progress}%` }}
    ></div>
  );
};

interface MenuContextType {
  activeMenu: string;
  changeMenu: (menu: string) => void;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export const MenuProvider: React.FC<{ children: any }> = ({ children }) => {
  const [activeMenu, setActiveMenu] = useState('Dashnoard');

  const changeMenu = (menu: any) => {
    setActiveMenu(menu);
  };

  return (
    <MenuContext.Provider value={{ activeMenu, changeMenu }}>
      {children}
    </MenuContext.Provider>
  );
};

type Role = {
  roleName: string;
};

export function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
  title: string;
}) {
  const { changeTab } = useSwitchTabs();
  const auth: any = useSelector(loginUserDetails);
  const { hasPermission, activeRole } = usePermissionContext();
  const roles = auth?.rolePermissions?.value?.rolePermission ?? [];
  const [showNav, setShowNav] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const navigate = useNavigate();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const toggleSubmenu = (name: string) => {
    setOpenSubmenu((prev) => (prev === name ? null : name));
  };

  const normalizeRoles = (roles: Role[] = []): Role[] => {
    const uniqueRoles = Array.from(
      new Map(roles.map((r) => [r.roleName, r])).values(),
    );

    const tenantAdmin = uniqueRoles.find((r) => r.roleName === 'TenantAdmin');

    if (!tenantAdmin) {
      return uniqueRoles;
    }

    return [
      tenantAdmin,
      ...uniqueRoles.filter((r) => r.roleName !== 'TenantAdmin'),
    ];
  };

  const primaryRole = normalizeRoles(roles)[0]?.roleName?.toUpperCase() as
    | ROLES
    | undefined;

  const { resetLocationDetails } = uerLocationDetails();
  const { resetPaperless } = userPaperlessStaff();

  const filteredNavigation = useMemo(() => {
    if (!primaryRole) return [];
    const normalizedRole = activeRole?.toUpperCase() as ROLES | undefined;

    // 🟢 SYSADMIN → FULL ACCESS (NO permission filtering)
    if (normalizedRole === ROLES.SYSADMIN) {
      return navigation.filter(
        (item) =>
          !item.allowedRoles || item.allowedRoles.includes(ROLES.SYSADMIN),
      );
    }

    if (normalizedRole === ROLES.EMPLOYEE || normalizedRole === ROLES.STAFF) {
      return navigation
        .filter(
          (item) => item.allowedRoles?.includes(ROLES.EMPLOYEE), // STAFF treated as EMPLOYEE
        )
        .map((item) => {
          // 🚫 Menu must have permission mapping
          if (!item?.menuCode && !item?.menuCodes && !item.children) {
            return null;
          }

          // Parent permission
          const parentAllowed = item?.menuCode
            ? hasPermission(item?.menuCode, 'any')
            : item?.menuCodes
              ? item?.menuCodes.some((code) => hasPermission(code, 'any'))
              : false;

          // No children → strict permission
          if (!item.children) {
            return parentAllowed ? item : null;
          }

          // Children permission
          const allowedChildren = item.children.filter((child) =>
            child?.menuCode ? hasPermission(child?.menuCode, 'any') : false,
          );

          // Show parent only if parent OR children allowed
          if (parentAllowed || allowedChildren.length > 0) {
            return { ...item, children: allowedChildren };
          }

          return null;
        })
        .filter(Boolean);
    }
    // // 🟢 2. TENANTADMIN / SYSADMIN
    return navigation
      .filter(
        (item) => !item.allowedRoles || item.allowedRoles.includes(primaryRole),
      )
      .map((item) => {
        // 🚫 Menu must have permission mapping
        if (!item.menuCode && !item.menuCodes && !item.children) {
          return null;
        }
        // Parent permission
        const parentAllowed = item.menuCode
          ? hasPermission(item.menuCode, 'any')
          : item.menuCodes
            ? item.menuCodes.some((code) => hasPermission(code, 'any'))
            : false;
        // No children → strict permission
        if (!item.children) {
          return parentAllowed ? item : null;
        }
        // Children permission
        const allowedChildren = item.children.filter((child) =>
          child.menuCode ? hasPermission(child.menuCode, 'any') : false,
        );
        // Show parent only if parent OR any child allowed
        if (parentAllowed || allowedChildren.length > 0) {
          return { ...item, children: allowedChildren };
        }
        return null;
      })
      .filter(Boolean);
  }, [primaryRole, hasPermission, activeRole]);

  useEffect(() => {
    if (primaryRole !== ROLES.SYSADMIN) {
      if (!filteredNavigation?.length) return;

      const target =
        filteredNavigation[0]?.children?.[0]?.to ?? filteredNavigation[0]?.to;

      if (!target) return;

      navigate(target, { replace: true });
    }
  }, [filteredNavigation]);

  const resolvedItemPaths = filteredNavigation?.map((item) => item?.to || null);

  const resolvedChildrenPaths = filteredNavigation?.map((item) => {
    return item?.children ? item.children.map((child) => child.to || '') : [];
  });

  const handleShowHideSidebar = () => {
    setShowNav((prev) => !prev);
  };
  const handleShowHideSearchBar = () => {
    setShowSearch((prev) => !prev);
  };

  const handleTabClick = () => {
    changeTab(0);
    resetPaperless();
  };

  return (
    <div className="sidePanel flex min-h-screen w-full flex-col bg-white">
      <aside
        className={`${
          showSearch ? 'active-search' : ''
        }   sidebar fixed inset-y-0 left-0 z-10 `}
      >
        <Logo />
        <nav
          className={`${showNav ? 'show-navbar' : ''} sidebar-navigation flex flex-1 flex-col`}
        >
          <ul className="nav-sidebar">
            {filteredNavigation?.map((item: any, idx: number) => {
              const currentPath = location.pathname;
              const matchPaths = [
                ...(item.matchPaths || []),
                ...(item.children?.flatMap(
                  (child: any) => child.matchPaths || [],
                ) || []),
              ];

              const resolvedItemPath =
                resolvedItemPaths && resolvedItemPaths[idx];
              const resolvedChildPaths =
                resolvedChildrenPaths && resolvedChildrenPaths[idx];

              const isStaticMatch = matchPaths.some((path: string) =>
                currentPath.startsWith(path),
              );

              const isAnyChildActive = resolvedChildPaths?.some(
                (childPath: any) => {
                  return (
                    currentPath === childPath ||
                    currentPath.startsWith(childPath + '/')
                  );
                },
              );
              const isItemActive =
                isStaticMatch ||
                (resolvedItemPath
                  ? currentPath.startsWith(resolvedItemPath + '/') &&
                    !isAnyChildActive
                  : false);

              const isActive = isItemActive || isAnyChildActive;

              return (
                <li key={item.name}>
                  {item?.children?.length > 0 ? (
                    <>
                      <NavLink
                        to={item.to}
                        className={cn(
                          'frame26086179-frame260861781',
                          'group flex flex-1 w-full items-center rounded-md p-2 text-base font-normal',
                          isActive && 'selected',
                        )}
                        onClick={() => {
                          handleTabClick();
                          toggleSubmenu(item.name);
                        }}
                      >
                        <img
                          src={`/assets/sidebar-icons/${item.icon}`}
                          alt="Icon"
                          className="nav-icon"
                        />
                        {item.name}

                        {/* Show arrow only if children exist */}
                        {openSubmenu !== item.name ? (
                          <img
                            src="/assets/iconsi2536-4nu9.svg"
                            alt="Arrow"
                            className={cn('nav-arrow')}
                          />
                        ) : (
                          <img
                            src="/assets/ToggleDownIconMenu.svg"
                            alt="Arrow"
                            className={cn('nav-arrow-down')}
                          />
                        )}
                      </NavLink>

                      <ul
                        className={cn(
                          '!bg-white rounded-lg shadow-[0_2px_6px_rgba(0,0,0,0.08)] list-none !w-auto overflow-hidden',
                          Styles.submenu,
                        )}
                        style={{
                          maxHeight:
                            openSubmenu === item.name ? '1000px' : '0px',
                          opacity: openSubmenu === item.name ? 1 : 0,
                          transform:
                            openSubmenu === item.name
                              ? 'translateY(0)'
                              : 'translateY(16px)',
                          pointerEvents:
                            openSubmenu === item.name ? 'auto' : 'none',
                          padding: openSubmenu === item.name ? '6px' : '0px',
                          transition:
                            'max-height 0.5s ease-in-out, opacity 0.3s ease-in-out, transform 0.3s ease-in-out, padding 0.3s ease-in-out',
                          willChange: 'max-height, opacity, transform, padding',
                          transformOrigin: 'top',
                        }}
                      >
                        {item.children.map((sub: any, subIdx: number) => (
                          <li key={sub.name}>
                            <NavLink
                              to={sub.to}
                              onClick={() => {
                                setShowNav(false);
                                handleTabClick();
                              }}
                              className={({ isActive }) => {
                                const isMatch =
                                  currentPath === sub.to ||
                                  currentPath.startsWith(`${sub.to}/`) ||
                                  (sub.matchPaths || []).some((p: string) =>
                                    currentPath.startsWith(p),
                                  );

                                return cn(
                                  'flex whitespace-nowrap items-center rounded-[12px] py-3 text-base leading-none text-gray-700 bg-[#E6F7FD] hover:bg-[#E6F7FD] transition-colors duration-200 font-[DM_Sans] text-[14px]',
                                  (isMatch || isActive) && 'selected',
                                );
                              }}
                            >
                              <img
                                src={`/assets/sidebar-icons/${sub.icon}`}
                                className="nav-icon"
                                alt="icon"
                              />
                              {sub.name}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <NavLink
                      to={item.to}
                      onClick={() => {
                        setOpenSubmenu(null);
                        setShowNav(false);
                        handleTabClick();
                      }}
                      end={
                        item.to === '/' ||
                        item.to === './' ||
                        item.to === '/dashboard'
                      }
                      className={({ isActive }) =>
                        cn(
                          'frame26086179-frame260861781',
                          'group flex flex-1 w-full items-center rounded-md p-2 text-base font-normal',
                          (isActive || isStaticMatch) && 'selected',
                        )
                      }
                    >
                      <img
                        src={`/assets/sidebar-icons/${item.icon}`}
                        alt="Icon"
                        className="nav-icon"
                      />
                      {item.name}

                      {/* Arrow removed for no-child menu items */}
                    </NavLink>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
      <div className="content-body">
        <header className="header sticky top-0 z-30 flex items-center justify-between bg-white">
          <div className="flex ">
            <button
              className={`${showNav ? 'active' : ''} hamburger-menu show-ipad`}
              onClick={handleShowHideSidebar}
            ></button>
            <button
              onClick={handleShowHideSearchBar}
              className={`${
                showSearch ? 'active' : ''
              } search-device-icon show-ipad`}
            >
              <img src="/assets/SearchStaff.svg" alt="" className="m-auto" />
            </button>
            <div
              className={`${
                showSearch ? 'show-searchbar' : ''
              } form-group hide-ipad header-search-field`}
            >
              <TextField
                placeholder="Search by keywords"
                type="text"
                size="small"
                variant="outlined"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={searchStaff} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </div>
          </div>
          <div className="sticky flex items-center justify-end">
            <button
              type="button"
              className="has-notification header-notification hide-mobile"
            >
              <span className="notification-count">2</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
              >
                <path
                  opacity="0.7"
                  d="M17.4411 12.1492L15.4911 5.1209C15.0747 3.61747 14.1674 2.29651 12.9136 1.36827C11.6598 0.440027 10.1315 -0.0421545 8.57199 -0.00153473C7.01248 0.039085 5.51137 0.600172 4.30757 1.59243C3.10377 2.58468 2.26645 3.95108 1.92888 5.47415L0.420635 12.2617C0.347654 12.5905 0.349434 12.9315 0.425844 13.2596C0.502253 13.5876 0.651342 13.8943 0.862111 14.1571C1.07288 14.4198 1.33995 14.6319 1.64362 14.7776C1.94729 14.9234 2.2798 14.9991 2.61663 14.9992H5.32189C5.49402 15.8469 5.95393 16.609 6.62369 17.1564C7.29345 17.7039 8.13187 18.0029 8.99689 18.0029C9.8619 18.0029 10.7003 17.7039 11.3701 17.1564C12.0398 16.609 12.4998 15.8469 12.6719 14.9992H15.2744C15.621 14.999 15.9628 14.9188 16.2733 14.7647C16.5838 14.6107 16.8545 14.3871 17.0643 14.1112C17.2741 13.8353 17.4173 13.5147 17.4828 13.1744C17.5483 12.8341 17.5336 12.4832 17.4411 12.1492ZM8.99689 16.4992C8.53319 16.4972 8.08141 16.3521 7.70336 16.0836C7.32531 15.8151 7.03945 15.4363 6.88489 14.9992H11.1089C10.9543 15.4363 10.6685 15.8151 10.2904 16.0836C9.91236 16.3521 9.46058 16.4972 8.99689 16.4992ZM15.8706 13.2029C15.8007 13.2957 15.71 13.3708 15.6058 13.4222C15.5016 13.4736 15.3868 13.5 15.2706 13.4992H2.61663C2.50433 13.4991 2.39347 13.4739 2.29222 13.4253C2.19098 13.3767 2.10194 13.306 2.03168 13.2184C1.96141 13.1308 1.91173 13.0285 1.88628 12.9191C1.86083 12.8097 1.86026 12.696 1.88463 12.5864L3.39289 5.7989C3.65865 4.60356 4.31637 3.53136 5.26148 2.75274C6.20659 1.97412 7.38485 1.53378 8.60897 1.50171C9.83308 1.46964 11.0328 1.84769 12.0174 2.57575C13.0019 3.30382 13.7149 4.34011 14.0429 5.5199L15.9929 12.5482C16.0247 12.6593 16.0303 12.7763 16.009 12.89C15.9878 13.0036 15.9404 13.1107 15.8706 13.2029Z"
                  fill="#222222"
                />
              </svg>
            </button>
            <button
              type="button"
              className="has-notification header-message hide-mobile"
            >
              <span className="notification-count">3</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
              >
                <g opacity="0.7" clipPath="url(#clip0_3707_4741)">
                  <path
                    d="M14.25 0.75H3.75C2.7558 0.751191 1.80267 1.14666 1.09966 1.84966C0.396661 2.55267 0.00119089 3.5058 0 4.5L0 13.5C0.00119089 14.4942 0.396661 15.4473 1.09966 16.1503C1.80267 16.8533 2.7558 17.2488 3.75 17.25H14.25C15.2442 17.2488 16.1973 16.8533 16.9003 16.1503C17.6033 15.4473 17.9988 14.4942 18 13.5V4.5C17.9988 3.5058 17.6033 2.55267 16.9003 1.84966C16.1973 1.14666 15.2442 0.751191 14.25 0.75ZM3.75 2.25H14.25C14.6991 2.25088 15.1376 2.38614 15.5092 2.63835C15.8808 2.89057 16.1684 3.24821 16.335 3.66525L10.5915 9.4095C10.1688 9.83049 9.59656 10.0669 9 10.0669C8.40344 10.0669 7.83118 9.83049 7.4085 9.4095L1.665 3.66525C1.83161 3.24821 2.11921 2.89057 2.49079 2.63835C2.86236 2.38614 3.30091 2.25088 3.75 2.25ZM14.25 15.75H3.75C3.15326 15.75 2.58097 15.5129 2.15901 15.091C1.73705 14.669 1.5 14.0967 1.5 13.5V5.625L6.348 10.47C7.05197 11.1722 8.00569 11.5665 9 11.5665C9.99431 11.5665 10.948 11.1722 11.652 10.47L16.5 5.625V13.5C16.5 14.0967 16.2629 14.669 15.841 15.091C15.419 15.5129 14.8467 15.75 14.25 15.75Z"
                    fill="#222222"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_3707_4741">
                    <rect width="18" height="18" fill="white" />
                  </clipPath>
                </defs>
              </svg>
            </button>
            <button type="button" className="header-setting hide-mobile">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
              >
                <g opacity="0.7">
                  <path
                    d="M0.75 3.5625H2.802C2.96298 4.1548 3.31438 4.67767 3.80199 5.05045C4.28961 5.42323 4.88634 5.62519 5.50012 5.62519C6.11391 5.62519 6.71064 5.42323 7.19825 5.05045C7.68587 4.67767 8.03727 4.1548 8.19825 3.5625H17.25C17.4489 3.5625 17.6397 3.48348 17.7803 3.34283C17.921 3.20218 18 3.01141 18 2.8125C18 2.61359 17.921 2.42282 17.7803 2.28217C17.6397 2.14152 17.4489 2.0625 17.25 2.0625H8.19825C8.03727 1.4702 7.68587 0.947329 7.19825 0.574551C6.71064 0.201774 6.11391 -0.000194408 5.50012 -0.000194408C4.88634 -0.000194408 4.28961 0.201774 3.80199 0.574551C3.31438 0.947329 2.96298 1.4702 2.802 2.0625H0.75C0.551087 2.0625 0.360322 2.14152 0.21967 2.28217C0.0790174 2.42282 -2.68221e-07 2.61359 -2.68221e-07 2.8125C-2.68221e-07 3.01141 0.0790174 3.20218 0.21967 3.34283C0.360322 3.48348 0.551087 3.5625 0.75 3.5625ZM5.49975 1.5C5.75934 1.5 6.0131 1.57698 6.22894 1.7212C6.44478 1.86542 6.613 2.0704 6.71234 2.31023C6.81168 2.55006 6.83767 2.81396 6.78703 3.06856C6.73639 3.32316 6.61138 3.55702 6.42783 3.74058C6.24427 3.92413 6.01041 4.04914 5.75581 4.09978C5.50121 4.15042 5.23731 4.12443 4.99748 4.02509C4.75765 3.92575 4.55267 3.75753 4.40845 3.54169C4.26423 3.32585 4.18725 3.07209 4.18725 2.8125C4.18765 2.46452 4.32606 2.13092 4.57211 1.88486C4.81817 1.63881 5.15178 1.5004 5.49975 1.5Z"
                    fill="#222222"
                  />
                  <path
                    d="M17.25 8.25H15.198C15.0373 7.65756 14.686 7.1345 14.1985 6.76157C13.7109 6.38864 13.1141 6.18657 12.5002 6.18657C11.8864 6.18657 11.2896 6.38864 10.802 6.76157C10.3145 7.1345 9.96321 7.65756 9.8025 8.25H0.75C0.551088 8.25 0.360322 8.32902 0.21967 8.46967C0.0790176 8.61032 0 8.80109 0 9C0 9.19891 0.0790176 9.38968 0.21967 9.53033C0.360322 9.67098 0.551088 9.75 0.75 9.75H9.8025C9.96321 10.3424 10.3145 10.8655 10.802 11.2384C11.2896 11.6114 11.8864 11.8134 12.5002 11.8134C13.1141 11.8134 13.7109 11.6114 14.1985 11.2384C14.686 10.8655 15.0373 10.3424 15.198 9.75H17.25C17.4489 9.75 17.6397 9.67098 17.7803 9.53033C17.921 9.38968 18 9.19891 18 9C18 8.80109 17.921 8.61032 17.7803 8.46967C17.6397 8.32902 17.4489 8.25 17.25 8.25ZM12.5002 10.3125C12.2407 10.3125 11.9869 10.2355 11.7711 10.0913C11.5552 9.94708 11.387 9.7421 11.2877 9.50227C11.1883 9.26244 11.1623 8.99854 11.213 8.74394C11.2636 8.48934 11.3886 8.25548 11.5722 8.07192C11.7557 7.88837 11.9896 7.76336 12.2442 7.71272C12.4988 7.66208 12.7627 7.68807 13.0025 7.78741C13.2424 7.88675 13.4473 8.05497 13.5916 8.27081C13.7358 8.48665 13.8127 8.74041 13.8127 9C13.8124 9.34797 13.6739 9.68158 13.4279 9.92764C13.1818 10.1737 12.8482 10.3121 12.5002 10.3125Z"
                    fill="#222222"
                  />
                  <path
                    d="M17.25 14.4375H8.19825C8.03727 13.8452 7.68587 13.3223 7.19826 12.9496C6.71064 12.5768 6.11391 12.3748 5.50012 12.3748C4.88634 12.3748 4.28961 12.5768 3.80199 12.9496C3.31438 13.3223 2.96298 13.8452 2.802 14.4375H0.75C0.551088 14.4375 0.360322 14.5165 0.21967 14.6572C0.0790176 14.7978 0 14.9886 0 15.1875C0 15.3864 0.0790176 15.5772 0.21967 15.7178C0.360322 15.8585 0.551088 15.9375 0.75 15.9375H2.802C2.96298 16.5298 3.31438 17.0527 3.80199 17.4254C4.28961 17.7982 4.88634 18.0002 5.50012 18.0002C6.11391 18.0002 6.71064 17.7982 7.19826 17.4254C7.68587 17.0527 8.03727 16.5298 8.19825 15.9375H17.25C17.4489 15.9375 17.6397 15.8585 17.7803 15.7178C17.921 15.5772 18 15.3864 18 15.1875C18 14.9886 17.921 14.7978 17.7803 14.6572C17.6397 14.5165 17.4489 14.4375 17.25 14.4375ZM5.49975 16.5C5.24016 16.5 4.9864 16.423 4.77056 16.2788C4.55472 16.1346 4.3865 15.9296 4.28716 15.6898C4.18782 15.4499 4.16183 15.186 4.21247 14.9314C4.26311 14.6768 4.38812 14.443 4.57167 14.2594C4.75523 14.0759 4.98909 13.9509 5.24369 13.9002C5.49829 13.8496 5.76219 13.8756 6.00202 13.9749C6.24185 14.0742 6.44683 14.2425 6.59105 14.4583C6.73527 14.6742 6.81225 14.9279 6.81225 15.1875C6.81166 15.5354 6.67318 15.8689 6.42717 16.1149C6.18116 16.3609 5.84766 16.4994 5.49975 16.5Z"
                    fill="#222222"
                  />
                </g>
              </svg>
            </button>
            <Progress />
            <Drawer>
              <DrawerTrigger asChild></DrawerTrigger>
              <DrawerContent
                side="left"
                className="bg-black pt-10 text-white sm:max-w-80"
              >
                <nav className="grid gap-6 text-lg font-medium">
                  <div className="flex h-16 shrink-0 items-center px-4">
                    <Logo />
                  </div>
                  {filteredNavigation?.map((item) => (
                    <NavLink
                      key={item?.name}
                      to={item?.to || ''}
                      end
                      className={() =>
                        cn(
                          'text-gray-300 hover:bg-gray-700 hover:text-white',
                          'group flex flex-1 w-full items-center rounded-md p-2 text-base font-normal',
                          item?.name == 'Dashboard' && 'text-white bg-sky-400',
                        )
                      }
                    >
                      {item?.name}
                    </NavLink>
                  ))}
                </nav>
              </DrawerContent>
            </Drawer>
            <UserSwitch />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="header-my-account">
                  <img src="/assets/user.jpg" alt="" width="40" height="40" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => navigate('./profile')}
                  className={cn(
                    'block px-4 py-2 text-sm text-gray-700 profile-menu',
                  )}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 14 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g opacity="0.7">
                      <path
                        d="M7 7C7.69223 7 8.36892 6.79473 8.9445 6.41015C9.52007 6.02556 9.96867 5.47894 10.2336 4.83939C10.4985 4.19985 10.5678 3.49612 10.4327 2.81719C10.2977 2.13825 9.96436 1.51461 9.47487 1.02513C8.98539 0.535644 8.36175 0.202301 7.68282 0.0672531C7.00388 -0.0677952 6.30015 0.0015165 5.66061 0.266423C5.02107 0.53133 4.47444 0.979934 4.08986 1.55551C3.70527 2.13108 3.5 2.80777 3.5 3.5C3.50093 4.42798 3.86997 5.31768 4.52615 5.97385C5.18233 6.63003 6.07203 6.99908 7 7ZM7 1.16667C7.46149 1.16667 7.91262 1.30352 8.29633 1.55991C8.68005 1.8163 8.97912 2.18071 9.15572 2.60707C9.33232 3.03343 9.37853 3.50259 9.2885 3.95521C9.19847 4.40784 8.97624 4.8236 8.64992 5.14992C8.32359 5.47624 7.90783 5.69847 7.45521 5.7885C7.00259 5.87853 6.53343 5.83233 6.10707 5.65572C5.68071 5.47912 5.31629 5.18005 5.0599 4.79633C4.80351 4.41262 4.66667 3.96149 4.66667 3.5C4.66667 2.88116 4.9125 2.28767 5.35008 1.85009C5.78767 1.4125 6.38116 1.16667 7 1.16667Z"
                        fill="#222222"
                      />
                      <path
                        d="M7 8.16669C5.60809 8.16823 4.27363 8.72185 3.28939 9.70608C2.30516 10.6903 1.75154 12.0248 1.75 13.4167C1.75 13.5714 1.81146 13.7198 1.92085 13.8292C2.03025 13.9386 2.17862 14 2.33333 14C2.48804 14 2.63642 13.9386 2.74581 13.8292C2.85521 13.7198 2.91667 13.5714 2.91667 13.4167C2.91667 12.3337 3.34687 11.2951 4.11265 10.5293C4.87842 9.76356 5.91703 9.33335 7 9.33335C8.08297 9.33335 9.12158 9.76356 9.88735 10.5293C10.6531 11.2951 11.0833 12.3337 11.0833 13.4167C11.0833 13.5714 11.1448 13.7198 11.2542 13.8292C11.3636 13.9386 11.512 14 11.6667 14C11.8214 14 11.9698 13.9386 12.0791 13.8292C12.1885 13.7198 12.25 13.5714 12.25 13.4167C12.2485 12.0248 11.6948 10.6903 10.7106 9.70608C9.72637 8.72185 8.39191 8.16823 7 8.16669Z"
                        fill="#222222"
                      />
                    </g>
                  </svg>

                  <span>Your Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate('./profile')}
                  className={cn(
                    'block px-4 py-2 text-sm text-gray-700 show-mobile profile-menu',
                  )}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                  >
                    <path
                      opacity="0.7"
                      d="M17.4411 12.1492L15.4911 5.1209C15.0747 3.61747 14.1674 2.29651 12.9136 1.36827C11.6598 0.440027 10.1315 -0.0421545 8.57199 -0.00153473C7.01248 0.039085 5.51137 0.600172 4.30757 1.59243C3.10377 2.58468 2.26645 3.95108 1.92888 5.47415L0.420635 12.2617C0.347654 12.5905 0.349434 12.9315 0.425844 13.2596C0.502253 13.5876 0.651342 13.8943 0.862111 14.1571C1.07288 14.4198 1.33995 14.6319 1.64362 14.7776C1.94729 14.9234 2.2798 14.9991 2.61663 14.9992H5.32189C5.49402 15.8469 5.95393 16.609 6.62369 17.1564C7.29345 17.7039 8.13187 18.0029 8.99689 18.0029C9.8619 18.0029 10.7003 17.7039 11.3701 17.1564C12.0398 16.609 12.4998 15.8469 12.6719 14.9992H15.2744C15.621 14.999 15.9628 14.9188 16.2733 14.7647C16.5838 14.6107 16.8545 14.3871 17.0643 14.1112C17.2741 13.8353 17.4173 13.5147 17.4828 13.1744C17.5483 12.8341 17.5336 12.4832 17.4411 12.1492ZM8.99689 16.4992C8.53319 16.4972 8.08141 16.3521 7.70336 16.0836C7.32531 15.8151 7.03945 15.4363 6.88489 14.9992H11.1089C10.9543 15.4363 10.6685 15.8151 10.2904 16.0836C9.91236 16.3521 9.46058 16.4972 8.99689 16.4992ZM15.8706 13.2029C15.8007 13.2957 15.71 13.3708 15.6058 13.4222C15.5016 13.4736 15.3868 13.5 15.2706 13.4992H2.61663C2.50433 13.4991 2.39347 13.4739 2.29222 13.4253C2.19098 13.3767 2.10194 13.306 2.03168 13.2184C1.96141 13.1308 1.91173 13.0285 1.88628 12.9191C1.86083 12.8097 1.86026 12.696 1.88463 12.5864L3.39289 5.7989C3.65865 4.60356 4.31637 3.53136 5.26148 2.75274C6.20659 1.97412 7.38485 1.53378 8.60897 1.50171C9.83308 1.46964 11.0328 1.84769 12.0174 2.57575C13.0019 3.30382 13.7149 4.34011 14.0429 5.5199L15.9929 12.5482C16.0247 12.6593 16.0303 12.7763 16.009 12.89C15.9878 13.0036 15.9404 13.1107 15.8706 13.2029Z"
                      fill="#222222"
                    ></path>
                  </svg>
                  <span>Notification</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate('./profile')}
                  className={cn(
                    'block px-4 py-2 text-sm text-gray-700 show-mobile profile-menu',
                  )}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                  >
                    <g opacity="0.7" clipPath="url(#clip0_3707_4741)">
                      <path
                        d="M14.25 0.75H3.75C2.7558 0.751191 1.80267 1.14666 1.09966 1.84966C0.396661 2.55267 0.00119089 3.5058 0 4.5L0 13.5C0.00119089 14.4942 0.396661 15.4473 1.09966 16.1503C1.80267 16.8533 2.7558 17.2488 3.75 17.25H14.25C15.2442 17.2488 16.1973 16.8533 16.9003 16.1503C17.6033 15.4473 17.9988 14.4942 18 13.5V4.5C17.9988 3.5058 17.6033 2.55267 16.9003 1.84966C16.1973 1.14666 15.2442 0.751191 14.25 0.75ZM3.75 2.25H14.25C14.6991 2.25088 15.1376 2.38614 15.5092 2.63835C15.8808 2.89057 16.1684 3.24821 16.335 3.66525L10.5915 9.4095C10.1688 9.83049 9.59656 10.0669 9 10.0669C8.40344 10.0669 7.83118 9.83049 7.4085 9.4095L1.665 3.66525C1.83161 3.24821 2.11921 2.89057 2.49079 2.63835C2.86236 2.38614 3.30091 2.25088 3.75 2.25ZM14.25 15.75H3.75C3.15326 15.75 2.58097 15.5129 2.15901 15.091C1.73705 14.669 1.5 14.0967 1.5 13.5V5.625L6.348 10.47C7.05197 11.1722 8.00569 11.5665 9 11.5665C9.99431 11.5665 10.948 11.1722 11.652 10.47L16.5 5.625V13.5C16.5 14.0967 16.2629 14.669 15.841 15.091C15.419 15.5129 14.8467 15.75 14.25 15.75Z"
                        fill="#222222"
                      ></path>
                    </g>
                    <defs>
                      <clipPath id="clip0_3707_4741">
                        <rect width="18" height="18" fill="white"></rect>
                      </clipPath>
                    </defs>
                  </svg>
                  <span>Messages</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate('./profile')}
                  className={cn(
                    'block px-4 py-2 text-sm text-gray-700 show-mobile profile-menu',
                  )}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                  >
                    <g opacity="0.7">
                      <path
                        d="M0.75 3.5625H2.802C2.96298 4.1548 3.31438 4.67767 3.80199 5.05045C4.28961 5.42323 4.88634 5.62519 5.50012 5.62519C6.11391 5.62519 6.71064 5.42323 7.19825 5.05045C7.68587 4.67767 8.03727 4.1548 8.19825 3.5625H17.25C17.4489 3.5625 17.6397 3.48348 17.7803 3.34283C17.921 3.20218 18 3.01141 18 2.8125C18 2.61359 17.921 2.42282 17.7803 2.28217C17.6397 2.14152 17.4489 2.0625 17.25 2.0625H8.19825C8.03727 1.4702 7.68587 0.947329 7.19825 0.574551C6.71064 0.201774 6.11391 -0.000194408 5.50012 -0.000194408C4.88634 -0.000194408 4.28961 0.201774 3.80199 0.574551C3.31438 0.947329 2.96298 1.4702 2.802 2.0625H0.75C0.551087 2.0625 0.360322 2.14152 0.21967 2.28217C0.0790174 2.42282 -2.68221e-07 2.61359 -2.68221e-07 2.8125C-2.68221e-07 3.01141 0.0790174 3.20218 0.21967 3.34283C0.360322 3.48348 0.551087 3.5625 0.75 3.5625ZM5.49975 1.5C5.75934 1.5 6.0131 1.57698 6.22894 1.7212C6.44478 1.86542 6.613 2.0704 6.71234 2.31023C6.81168 2.55006 6.83767 2.81396 6.78703 3.06856C6.73639 3.32316 6.61138 3.55702 6.42783 3.74058C6.24427 3.92413 6.01041 4.04914 5.75581 4.09978C5.50121 4.15042 5.23731 4.12443 4.99748 4.02509C4.75765 3.92575 4.55267 3.75753 4.40845 3.54169C4.26423 3.32585 4.18725 3.07209 4.18725 2.8125C4.18765 2.46452 4.32606 2.13092 4.57211 1.88486C4.81817 1.63881 5.15178 1.5004 5.49975 1.5Z"
                        fill="#222222"
                      ></path>
                      <path
                        d="M17.25 8.25H15.198C15.0373 7.65756 14.686 7.1345 14.1985 6.76157C13.7109 6.38864 13.1141 6.18657 12.5002 6.18657C11.8864 6.18657 11.2896 6.38864 10.802 6.76157C10.3145 7.1345 9.96321 7.65756 9.8025 8.25H0.75C0.551088 8.25 0.360322 8.32902 0.21967 8.46967C0.0790176 8.61032 0 8.80109 0 9C0 9.19891 0.0790176 9.38968 0.21967 9.53033C0.360322 9.67098 0.551088 9.75 0.75 9.75H9.8025C9.96321 10.3424 10.3145 10.8655 10.802 11.2384C11.2896 11.6114 11.8864 11.8134 12.5002 11.8134C13.1141 11.8134 13.7109 11.6114 14.1985 11.2384C14.686 10.8655 15.0373 10.3424 15.198 9.75H17.25C17.4489 9.75 17.6397 9.67098 17.7803 9.53033C17.921 9.38968 18 9.19891 18 9C18 8.80109 17.921 8.61032 17.7803 8.46967C17.6397 8.32902 17.4489 8.25 17.25 8.25ZM12.5002 10.3125C12.2407 10.3125 11.9869 10.2355 11.7711 10.0913C11.5552 9.94708 11.387 9.7421 11.2877 9.50227C11.1883 9.26244 11.1623 8.99854 11.213 8.74394C11.2636 8.48934 11.3886 8.25548 11.5722 8.07192C11.7557 7.88837 11.9896 7.76336 12.2442 7.71272C12.4988 7.66208 12.7627 7.68807 13.0025 7.78741C13.2424 7.88675 13.4473 8.05497 13.5916 8.27081C13.7358 8.48665 13.8127 8.74041 13.8127 9C13.8124 9.34797 13.6739 9.68158 13.4279 9.92764C13.1818 10.1737 12.8482 10.3121 12.5002 10.3125Z"
                        fill="#222222"
                      ></path>
                      <path
                        d="M17.25 14.4375H8.19825C8.03727 13.8452 7.68587 13.3223 7.19826 12.9496C6.71064 12.5768 6.11391 12.3748 5.50012 12.3748C4.88634 12.3748 4.28961 12.5768 3.80199 12.9496C3.31438 13.3223 2.96298 13.8452 2.802 14.4375H0.75C0.551088 14.4375 0.360322 14.5165 0.21967 14.6572C0.0790176 14.7978 0 14.9886 0 15.1875C0 15.3864 0.0790176 15.5772 0.21967 15.7178C0.360322 15.8585 0.551088 15.9375 0.75 15.9375H2.802C2.96298 16.5298 3.31438 17.0527 3.80199 17.4254C4.28961 17.7982 4.88634 18.0002 5.50012 18.0002C6.11391 18.0002 6.71064 17.7982 7.19826 17.4254C7.68587 17.0527 8.03727 16.5298 8.19825 15.9375H17.25C17.4489 15.9375 17.6397 15.8585 17.7803 15.7178C17.921 15.5772 18 15.3864 18 15.1875C18 14.9886 17.921 14.7978 17.7803 14.6572C17.6397 14.5165 17.4489 14.4375 17.25 14.4375ZM5.49975 16.5C5.24016 16.5 4.9864 16.423 4.77056 16.2788C4.55472 16.1346 4.3865 15.9296 4.28716 15.6898C4.18782 15.4499 4.16183 15.186 4.21247 14.9314C4.26311 14.6768 4.38812 14.443 4.57167 14.2594C4.75523 14.0759 4.98909 13.9509 5.24369 13.9002C5.49829 13.8496 5.76219 13.8756 6.00202 13.9749C6.24185 14.0742 6.44683 14.2425 6.59105 14.4583C6.73527 14.6742 6.81225 14.9279 6.81225 15.1875C6.81166 15.5354 6.67318 15.8689 6.42717 16.1149C6.18116 16.3609 5.84766 16.4994 5.49975 16.5Z"
                        fill="#222222"
                      ></path>
                    </g>
                  </svg>
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className={cn(
                    'block px-4 py-2 text-sm text-gray-700 w-full profile-menu',
                  )}
                  onClick={() => {
                    localStorage.removeItem('user');
                    localStorage.removeItem('admin');
                    localStorage.removeItem('employee');
                    navigate('/');
                    localStorage.removeItem('selectedLocationId');
                    localStorage.removeItem('selectedStaff');
                    resetLocationDetails();
                    localStorage.clear();
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                  >
                    <path
                      d="m21.5 20.5l-2-2m-7.6-7.6c-1 1-2.4 1.6-3.9 1.6-1.4 0-2.8-0.6-3.9-1.6-1-1-1.6-2.4-1.6-3.9 0-1.5 0.6-2.9 1.7-3.9 1-1 2.4-1.6 3.8-1.6 1.5 0.1 2.8 0.6 3.9 1.7 1 1 1.6 2.4 1.6 3.8 0 1.4-0.6 2.8-1.6 3.9zm0 0l4.1 4.1m0 0l-3 3 3.5 3.5 3-3m-3.5-3.5l3.5 3.5"
                      fill="none"
                      stroke="#000"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      opacity="0.7"
                    />
                  </svg>
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="">{children}</main>
      </div>
    </div>
  );
}

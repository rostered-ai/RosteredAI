import { Drawer, Checkbox } from '@mui/material';
import React, { useEffect, useState } from 'react';

import { cn } from '@/utils/cn';
import { getButtonClass } from '@/utils/ui-utils';

import BottomSlideModal from './bottom-slide-model';
interface Action {
  label: string;
  onClick: () => void;
  icon?: string;
  variant?: 'primary' | 'dark' | 'danger' | 'default' | 'green' | string;
  disabled?: boolean;
  type?: 'button' | 'submit';
}

type WidthOption = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full' | string;
type SideOption = 'left' | 'right';

interface BottomModalProps {
  open: boolean;
  title?: string;
  children: React.ReactNode;
  actions?: Action[];
  onClose: () => void;
  showOverlay?: boolean;
  animationDuration?: number;
  width?: WidthOption;
  checkboxLabel?: string;
  checkboxValue?: boolean;
  onCheckboxChange?: (checked: boolean) => void;
  hideChildren?: boolean;
  showHeader?: boolean;
  isBackground?: boolean;
}

interface OffCanvasProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subTitle?: string;
  checkbox?: boolean;
  checkboxValue?: boolean;
  prevNextButton?: boolean;
  onCheckboxChange?: (checked: boolean) => void;

  children: React.ReactNode;
  actions?: Action[];
  width?: WidthOption;
  side?: SideOption;
  className?: string;
  classNameBody?: string;
  asModal?: boolean;
  animationDuration?: number;
  onCancel?: () => void;
  onConfirm?: () => void;
  showFooter?: boolean;
  bottomModal?: BottomModalProps;
  leftActions?: Action[];
  contractsReviewed?: boolean;
  isBackground?: boolean;
  totalContracts?: number;
  currentReviewIndex?: number;
  flexShow?: boolean;
}

const getWidthValue = (width?: WidthOption) => {
  switch (width) {
    case 'sm':
      return 300;
    case 'md':
      return 500;
    case 'base':
      return 600;
    case 'lg':
      return 650;
    case 'lg2':
      return 750;
    case 'xl':
      return 900;
    case '2xl':
      return 1200;
    case 'full':
      return '100vw';
    default:
      return typeof width === 'string' ? width : 500;
  }
};

const PrimaryOffCanvas: React.FC<OffCanvasProps> = ({
  open,
  onClose,
  prevNextButton,
  title,
  subTitle,
  children,
  actions = [],
  width = 'md',
  side = 'right',
  className = '',
  classNameBody = '',
  animationDuration = 300,
  showFooter = true,
  bottomModal,
  checkbox,
  checkboxValue = false,
  onCheckboxChange,
  leftActions = [],
  contractsReviewed = false,
  isBackground = true,
  totalContracts = 0,
  currentReviewIndex = 0,
  flexShow = false,
}) => {
  const [shouldRender, setShouldRender] = useState<boolean>(false);

  useEffect(() => {
    if (open) {
      const timeout = setTimeout(() => setShouldRender(true), 10);
      return () => clearTimeout(timeout);
    } else {
      setShouldRender(false);
    }
  }, [open]);

  const safeTotal = totalContracts || 0;
  const safeCurrent = Math.min(currentReviewIndex, safeTotal);
  const percent =
    safeTotal > 0 ? Math.round((safeCurrent / safeTotal) * 100) : 0;

  return (
    <>
      <Drawer
        anchor={side}
        open={shouldRender}
        onClose={onClose}
        transitionDuration={animationDuration}
        PaperProps={{
          sx: {
            maxWidth: width !== 'lg' ? getWidthValue(width) : '960px',
          },
          className: `side-popup ${cn(className)}`,
        }}
      >
        {/* <div className="side-popup-header">
          <div className="side-popup-title-container">
            {checkbox || prevNextButton ? (
              <div className="flex items-center">
                {checkbox && (
                  <Checkbox
                    color="primary"
                    checked={checkboxValue}
                    onChange={(e) => onCheckboxChange?.(e.target.checked)}
                    icon={
                      <img
                        src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                        alt="unchecked"
                        style={{ width: 20, height: 20 }}
                      />
                    }
                    checkedIcon={
                      <img
                        src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                        alt="checked"
                        style={{ width: 20, height: 20 }}
                      />
                    }
                  />
                )}
                {prevNextButton && (
                  <div className="popup-arrows">
                    <button className="popup-arrow-previous">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M15 18L9 12L15 6"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>
                    </button>
                    <button className="popup-arrow-next">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M9 18L15 12L9 6"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                )}
                <h6 style={{ fontWeight: '500', color: '#222222' }}>{title}</h6>
              </div>
            ) : (
              <h6 style={{ fontWeight: '500', color: '#222222' }}>{title}</h6>
            )}
          </div>
          <div className="inline-flex items-center gap-2 relative flex-[0_0_auto]">
            {contractsReviewed && (
              <>
                <span className="relative w-fit mt-[-1.00px] [font-family:'DM_Sans',Helvetica] font-medium text-dark text-base tracking-[0] leading-[normal]">
                  0/1 Contracts & Document Reviewed:
                </span>
                <div className="flex flex-col w-[105px] h-4 bg-lightBlue rounded-[10px]" />
              </>
            )}
            <button
              className="side-popup-close"
              onClick={onClose}
              aria-label="Close"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M11 1L1 11M1 1L11 11"
                  stroke="#334155"
                  strokeWidth="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </div>
        </div> */}
        <div className="side-popup-header flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-3">
          {/* Left side: Title */}
          <div className="flex min-w-[200px] flex-1 items-center gap-2">
            {checkbox && (
              <Checkbox
                color="primary"
                checked={checkboxValue}
                onChange={(e) => onCheckboxChange?.(e.target.checked)}
                icon={
                  <img
                    src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                    alt="unchecked"
                    className="size-5"
                  />
                }
                checkedIcon={
                  <img
                    src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                    alt="checked"
                    className="size-5"
                  />
                }
              />
            )}

            {prevNextButton && (
              <div className="popup-arrows flex items-center gap-1">
                <button className="popup-arrow-previous rounded p-1 hover:bg-gray-100">
                  <svg
                    className="size-5 text-black"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M15 18L9 12L15 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button className="popup-arrow-next rounded p-1 hover:bg-gray-100">
                  <svg
                    className="size-5 text-black"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M9 18L15 12L9 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            )}
            <div className="flex flex-col">
              <h6 className=" text-sm font-medium text-[#222222] md:text-base">
                {title}
              </h6>

              {subTitle && (
                <p className="text-[#222222] truncate text-sm">{subTitle}</p>
              )}
            </div>
          </div>

          {/* Right side: Contracts info + Close */}
          <div className="flex flex-wrap items-center justify-end gap-3">
            {contractsReviewed && (
              <div className="flex min-w-[150px] flex-1 flex-wrap items-center gap-2 sm:flex-none">
                <span className="whitespace-nowrap text-sm font-medium text-gray-800">
                  {currentReviewIndex}/{totalContracts} Contracts & Documents
                  Reviewed:
                </span>

                <div className="relative h-2 w-28 rounded-full bg-blue-100 overflow-hidden">
                  <div
                    className="absolute left-0 top-0 h-full bg-[#16C47F] transition-all duration-500 ease-in-out"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            )}

            <button
              className="side-popup-close shrink-0 rounded-full p-2 hover:bg-gray-100"
              onClick={onClose}
              aria-label="Close"
            >
              <svg
                className="size-3 text-slate-700"
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M11 1L1 11M1 1L11 11"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div
          className={cn(
            'side-popup-body',
            {
              '!p-0': contractsReviewed,
              'side-popup-body-no-bg': !isBackground,
            },
            !contractsReviewed && classNameBody,
          )}
        >
          {children}
          {/* Bottom Slide Modal */}
          {bottomModal?.open && (
            <BottomSlideModal
              open={bottomModal.open}
              onClose={bottomModal.onClose}
              title={bottomModal.title}
              width={getWidthValue(bottomModal.width || width)}
              showOverlay={bottomModal.showOverlay}
              actions={bottomModal.actions}
              animationDuration={
                bottomModal.animationDuration || animationDuration
              }
              checkboxLabel={bottomModal.checkboxLabel}
              checkboxValue={bottomModal.checkboxValue}
              onCheckboxChange={bottomModal.onCheckboxChange}
              hideChildren={bottomModal.hideChildren}
              showHeader={bottomModal.showHeader}
              isBackground={bottomModal.isBackground}
            >
              {bottomModal.children}
            </BottomSlideModal>
          )}
        </div>

        {showFooter && leftActions?.length > 0 && (
          <div className="side-popup-footer">
            {leftActions?.map((action, idx) => (
              <button
                key={`left-${idx}`}
                type={action.type || 'button'}
                className={cn(
                  'btn btn-medium',
                  getButtonClass(action.variant),
                  action.disabled && 'opacity-50 cursor-not-allowed',
                )}
                onClick={action.onClick}
                disabled={action.disabled}
              >
                {action.icon && (
                  <img src={action.icon} alt="" className="mr-2" />
                )}
                {action.label}
              </button>
            ))}
          </div>
        )}

        {showFooter && actions.length > 0 && (
          <div className="side-popup-footer">
            <div className="flex w-full justify-end">
              {actions.map((action, idx) => (
                <button
                  key={idx}
                  type={action.type || 'button'}
                  className={cn(
                    'btn btn-medium ',
                    getButtonClass(action.variant),
                    action.disabled && 'disabled',
                  )}
                  onClick={action.onClick}
                  disabled={action.disabled}
                >
                  {action.icon && <img src={action?.icon} alt="" />}
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
};

export default PrimaryOffCanvas;

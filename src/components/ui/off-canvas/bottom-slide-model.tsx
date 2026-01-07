import { Checkbox } from '@mui/material';
import React, { useEffect, useState } from 'react';

import { cn } from '@/utils/cn';
import { getButtonClass } from '@/utils/ui-utils';

interface Action {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'dark' | 'danger' | 'default' | string;
  disabled?: boolean;
  type?: 'button' | 'submit';
}

interface BottomSlideModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  width?: any;
  children?: React.ReactNode;
  actions?: Action[];
  onCancel?: () => void;
  onConfirm?: () => void;
  showHeader?: boolean;
  showFooter?: boolean;
  showOverlay?: boolean;
  animationDuration?: number;
  checkboxLabel?: string;
  checkboxValue?: boolean;
  onCheckboxChange?: (checked: boolean) => void;
  hideChildren?: boolean;
  isBackground?: boolean;
}

const BottomSlideModal: React.FC<BottomSlideModalProps> = ({
  open,
  onClose,
  title,
  width = '100%',
  children,
  actions = [],
  onCancel,
  onConfirm,
  showHeader = true,
  showFooter = true,
  showOverlay = true,
  animationDuration = 300,
  checkboxLabel,
  checkboxValue = false,
  onCheckboxChange,
  hideChildren = false,
  isBackground = true,
}) => {
  const [isVisible, setIsVisible] = useState(open);
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    if (open) {
      setIsVisible(true);
      requestAnimationFrame(() => {
        setShouldAnimate(true);
      });
    } else {
      setShouldAnimate(false);
      const timeout = setTimeout(() => {
        setIsVisible(false);
      }, animationDuration);
      return () => clearTimeout(timeout);
    }
  }, [open, animationDuration]);

  if (!isVisible) return null;

  return (
    <>
      {showOverlay && (
        <div
          className="fixed inset-0 z-[999] bg-black/30 transition-opacity"
          onClick={onClose}
        />
      )}

      <div
        className={cn(
          'fixed z-[999] bottom-0 right-0 bg-white shadow-md transition-transform  side-popup side-popup-bottom',
          shouldAnimate ? 'translate-y-0' : 'translate-y-full',
        )}
        style={{
          transitionDuration: `${animationDuration}ms`,
          width: width,
        }}
      >
        {/* Header */}
        {showHeader && (
          <div className="side-popup-header">
            <div className="side-popup-title-container">
              {checkboxLabel && (
                <div className="form-check">
                  <label className="MuiFormControlLabel-root">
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
                    <span className="text-base font-medium ml-1">
                      {checkboxLabel}
                    </span>
                  </label>
                </div>
              )}
              {title && (
                <h6 style={{ fontWeight: '500', lineHeight: '1.3' }}>
                  {title}
                </h6>
              )}
            </div>
            <button
              onClick={onClose}
              className="side-popup-close"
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
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
              </svg>
            </button>
          </div>
        )}

        {!hideChildren && (
          <div
            className={`side-popup-body ${isBackground ? '' : 'side-popup-body-no-bg'}`}
          >
            {children}
          </div>
        )}

        {showFooter && (actions.length > 0 || onCancel || onConfirm) && (
          <div className="side-popup-footer">
            <div className="flex w-full justify-end">
              {actions.map((action, index) => (
                <button
                  key={index}
                  type={action.type || 'button'}
                  onClick={action.onClick}
                  disabled={action.disabled}
                  className={cn(
                    'btn btn-medium',
                    getButtonClass(action.variant),
                    action.disabled && 'opacity-50 cursor-not-allowed',
                  )}
                >
                  {action.label}
                </button>
              ))}
              {onCancel && (
                <button
                  className="btn btn-medium btn-light-dark"
                  onClick={onCancel}
                >
                  Cancel
                </button>
              )}
              {onConfirm && (
                <button
                  className="btn btn-medium btn-primary"
                  onClick={onConfirm}
                >
                  Confirm
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default BottomSlideModal;

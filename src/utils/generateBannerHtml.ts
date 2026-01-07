import SuccessBannerIcon from '@/assets/SuccessBannerIcon.svg';
import ErrorBannerIcon from '@/assets/ErrorBannerIcon.svg';
import WarningBannerIcon from '@/assets/WarningBannerIcon.svg';
import BannerCloseIcon from '@/assets/BannerCloseIcon.svg';

export const generateBannerHtml = ({
  type = 'info', // "success" | "error" | "warning" | "info"
  title = '',
  content = '',
  cta = { linkText: '', linkUrl: '', buttonLabel: '', buttonLink: '' },
  actionType = 'none', // "none" | "button" | "text" | "both"
  onCancel = () => { }, // Function to handle cancel action
}: {
  type?: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  content: string; // already formatted HTML from ReactQuill
  cta?: {
    linkText?: string;
    linkUrl?: string;
    buttonLabel?: string;
    buttonLink?: string;
  };
  actionType?: 'none' | 'button' | 'text' | 'both';
  onCancel?: (userId?: string, notificationId?: string) => void;
}) => {
  const configMap = {
    success: {
      bgColor: '#E6F4EA',
      borderColor: '#34A853',
      textColor: '#222222',
      icon: SuccessBannerIcon,
      btnColor: 'btn btn-green',
      linkColor: 'var(--green)',
    },
    error: {
      bgColor: '#FEECEA',
      borderColor: '#D93025',
      textColor: '#5F2120',
      icon: ErrorBannerIcon,
      btnColor: 'btn btn-danger',
      linkColor: 'var(--red)',
    },
    warning: {
      bgColor: '#FEF7E0',
      borderColor: '#F9AB00',
      textColor: '#222222',
      icon: WarningBannerIcon,
      btnColor: 'btn btn-warning',
      linkColor: 'var(--orange)',
    },
    info: {
      bgColor: '#E8F0FE',
      borderColor: '#1A73E8',
      textColor: '#222222',
      icon: 'https://yourcdn.com/info-icon.svg',
      btnColor: '#1A73E8',
      linkColor: 'var(--orange)',
    },
  };

  const config = configMap[type];

  const getTarget = (url: string) =>
    url.startsWith('http') ? '_blank' : '_self';

  // Generate JSON for backend payload
  const jsonPayload: any = {
    // type,
    // title,
    content,
    actions: {
      type: actionType,
    },
  };

  if (actionType === 'button' && cta?.buttonLabel && cta?.buttonLink) {
    jsonPayload.actions.button = {
      text: cta.buttonLabel,
      url: cta.buttonLink,
      target: getTarget(cta.buttonLink),
    };
  }

  if (actionType === 'text' && cta?.linkText && cta?.linkUrl) {
    jsonPayload.actions.link = {
      text: cta.linkText,
      url: cta.linkUrl,
      target: getTarget(cta.linkUrl),
    };
  }

  if (
    actionType === 'both' &&
    cta?.buttonLabel &&
    cta?.buttonLink &&
    cta?.linkText &&
    cta?.linkUrl
  ) {
    jsonPayload.actions.button = {
      text: cta.buttonLabel,
      url: cta.buttonLink,
      target: getTarget(cta.buttonLink),
    };
    jsonPayload.actions.link = {
      text: cta.linkText,
      url: cta.linkUrl,
      target: getTarget(cta.linkUrl),
    };
  }

  // Generate HTML for frontend display
  const html = `
      <div class="banner-container" style="background-color: ${config.bgColor}; padding: 16px; font-family: Arial, sans-serif; box-shadow: 0px 1px 4px rgba(0, 0, 0, 0.1);position:relative;display: flex;">
      <div class="banner-header" style="display: flex; align-items: center;width:100%">
        <img src="${config.icon}" alt="${type}" class="banner-icon" style="width: 34px; height: 34px; margin-right: 12px;" />
        <div>
          ${title ? `<h4 class="banner-title" style="margin: 0 0 4px 0; color: ${config.textColor}; font-weight: 600; font-size: 16px;">${title}</h4>` : ''}
          <div class="banner-content" style="color: #222222; font-size: 14px; line-height: 1.5;">${content}</div>
        </div>
      </div>
      ${actionType === 'button' && cta?.buttonLabel && cta?.buttonLink
      ? `<div class="banner-action" style="margin-right:20px;width: 100%;justify-content: flex-end;align-items: center;display:flex;">
              <a href="${cta.buttonLink}" target="${getTarget(cta.buttonLink)}" class="banner-button btn ${config.btnColor}" style="width:auto !important;">
                ${cta.buttonLabel}
              </a>
            </div>`
      : ''
    }
      ${actionType === 'text' && cta?.linkText && cta?.linkUrl
      ? `<div class="banner-action" style="display: flex;align-items: center;margin-right:20px;width: 100%;justify-content: flex-end;align-items: center;">
              <a href="${cta.linkUrl}" target="${getTarget(cta.linkUrl)}" class="banner-text-link" style="color: ${config.linkColor}; text-decoration: none; font-size: 14px; font-weight: 500;">
                ${cta.linkText}
              </a>
            </div>`
      : ''
    }
      ${actionType === 'both' &&
      cta?.buttonLabel &&
      cta?.buttonLink &&
      cta?.linkText &&
      cta?.linkUrl
      ? `<div class="banner-actions" style="margin-top: 12px; display: flex; gap: 20px;margin-right:20px;width: 100%;justify-content: flex-end;align-items: center;">
              <a href="${cta.linkUrl}" target="${getTarget(cta.linkUrl)}" class="banner-text-link" style="color: ${config.linkColor}; text-decoration: none; font-size: 14px; font-weight: 500;display: flex;align-items: center;">
                    ${cta.linkText}
              </a>

              <a href="${cta.buttonLink}" target="${getTarget(cta.buttonLink)}" class="banner-button btn ${config.btnColor}" style="width:auto !important;">
                ${cta.buttonLabel}
              </a>
              
            </div>`
      : ''
    }
     
         <button class="banner-cancel-button" onclick="(${onCancel.toString()})()" style="position: absolute; top: 8px; right: 8px; background: transparent; border: none; cursor: pointer;">
          <img src="${BannerCloseIcon}" alt="Cancel" style="width: 16px; height: 16px;" />
        </button>
    
    </div>
  `;

  return { html, jsonPayload };
};

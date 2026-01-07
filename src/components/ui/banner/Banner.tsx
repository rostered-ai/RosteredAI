import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  IconButton,
  Box,
  Slide,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { SxProps } from '@mui/system';
import SuccessBannerIcon from '@/assets/SuccessBannerIcon.svg';
import ErrorBannerIcon from '@/assets/ErrorBannerIcon.svg';
import WarningBannerIcon from '@/assets/WarningBannerIcon.svg';

const iconStyle = {
  width: 34,
  height: 34,
  display: 'inline-block',
};

export type BannerType = 'error' | 'warning' | 'success';

interface BannerProps {
  type: BannerType;
  message: string;
  title?: string;
  persistent?: boolean;
  persistTitle?: string;
  sticky?: boolean;
  cta?: {
    label: string;
    link: string;
  };
  visible?: boolean;
  onClose?: () => void;
  sx?: SxProps;
}

const bannerConfig: Record<
  BannerType,
  {
    color: 'warning' | 'error' | 'success';
    icon: JSX.Element;
    colorBtn: string;
    titleColor: string;
  }
> = {
  warning: {
    color: 'warning',
    icon: <img src={WarningBannerIcon} alt="Warning" style={iconStyle} />,

    colorBtn: 'btn btn-warning',
    titleColor: 'var(--orange)',
  },
  success: {
    color: 'success',
    icon: <img src={SuccessBannerIcon} alt="Success" style={iconStyle} />,

    colorBtn: 'btn btn-green',
    titleColor: 'var(--green)',
  },
  error: {
    color: 'error',
    icon: <img src={ErrorBannerIcon} alt="Error" style={iconStyle} />,

    colorBtn: 'btn btn-danger',
    titleColor: 'var(--red)',
  },
};

const Banner: React.FC<BannerProps> = ({
  type,
  message,
  title,
  persistent = false,
  persistTitle,
  sticky = true,
  cta,
  visible = true,
  onClose,
  sx = {},
}) => {
  const [isVisible, setIsVisible] = useState(visible);
  const { color, icon, colorBtn, titleColor } = bannerConfig[type];

  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  useEffect(() => {
    setIsVisible(visible);
  }, [visible]);

  if (!isVisible) return null;

  return (
    <Slide direction="down" in={isVisible} mountOnEnter unmountOnExit>
      <Box
        sx={{
          width: '100%',
          zIndex: 1301,
          position: sticky ? 'sticky' : 'relative',
          top: 0,
          boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.1)',
          ...sx,
        }}
      >
        <Alert
          severity={color}
          icon={false}
          action={
            !persistent && (
              <IconButton
                sx={{ color: '#546E7A' }}
                size="small"
                onClick={handleClose}
              >
                <CloseIcon fontSize="inherit" />
              </IconButton>
            )
          }
          sx={{
            borderRadius: 0,
            display: 'flex',
            alignItems: 'start',
            justifyContent: 'space-between',

            '& .MuiAlert-action': {
              marginLeft: 0,
            },
            '& .MuiAlert-message': {
              width: '100%',
            },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              gap={2}
              width="100%"
              sx={{
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'start', sm: 'center' },
              }}
            >
              <Box
                display="flex"
                alignItems="center"
                gap={1.5}
                flex="1"
                sx={{
                  width: { xs: '100%', sm: '50%' },
                }}
              >
                <Box>{icon}</Box>
                <Box>
                  {title && (
                    <Typography
                      variant="subtitle1"
                      fontWeight={600}
                      color="#222222"
                    >
                      {title}
                    </Typography>
                  )}
                  <Typography variant="body2" color="#222222">
                    {message}
                  </Typography>
                </Box>
              </Box>

              {cta && (
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="end"
                  gap={2}
                  sx={{
                    width: { xs: '100%', sm: '50%' },
                    justifyContent: { xs: 'space-between', sm: 'end' },
                  }}
                >
                  {persistTitle && (
                    <a
                      href={cta.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: titleColor || 'inherit',
                        width: 'auto',
                      }}
                    >
                      {persistTitle}
                    </a>
                  )}
                  <Button
                    className={colorBtn}
                    sx={{
                      width: 'fit-content !important',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {cta.label}
                  </Button>
                </Box>
              )}
            </Box>
          </Box>
        </Alert>
      </Box>
    </Slide>
  );
};

export default Banner;

/*******************************  HOW TO USE  ***************************************/

//  <Banner
//     type="success"
//     title="Failed to export"
//     message="Export failed due to a server error. Please try again later."
//     persistTitle="Learn More About this feature"
//     sticky={true}
//     persistent={false}
//     cta={{ label: 'Learn more', link: 'https://status.example.com' }}
//   />

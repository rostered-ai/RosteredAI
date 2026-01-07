import React from 'react';
import { Box, Typography, Button } from '@mui/material';

export interface DetailRow {
  label: string;
  value?: React.ReactNode;
}

interface DetailSectionProps {
  title: string;
  rows: DetailRow[];
  onEdit?: () => void;

  // Custom styling props
  className?: string;
  leftStripeColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  labelColor?: string;
  valueColor?: string;
  titleColor?: string;
  labelWidth?: number | string;
}

const DetailSection: React.FC<DetailSectionProps> = ({
  title,
  rows,
  onEdit,
  className,
  leftStripeColor = '#00AEEF',
  backgroundColor = '#F2FBFF',
  borderColor = '#DDF2FA',
  labelColor = '#333',
  valueColor = '#111',
  titleColor = '#222',
  labelWidth = '300px',
}) => {
  return (
    <Box mb="30px" className={className}>
      {/* Title + Edit Button */}
      {title && (
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb="16px"
          sx={{
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: '8px', md: '0' },
          }}
        >
          <Typography
            sx={{
              fontSize: '20px',
              fontFamily: 'DM Sans',
              fontWeight: 600,
              color: titleColor,
              textAlign: { xs: 'center', md: 'left' },
              width: '100%',
            }}
          >
            {title}
          </Typography>

          {onEdit && (
            <Button
              variant="outlined"
              onClick={onEdit}
              sx={{
                display: { xs: 'none', md: 'block' },
                padding: '6px 16px',
                borderRadius: '10px',
                background: 'rgba(222,242,255,1)',
                border: 'none',
                color: 'rgba(1, 173, 239, 1)',
                fontWeight: 500,
                fontSize: '14px',
                textTransform: 'none',
                '&:hover': {
                  background: 'rgba(200,236,255,1)',
                  border: 'none',
                },
              }}
            >
              Edit
            </Button>
          )}
        </Box>
      )}

      {/* Outer Container */}
      <Box
        sx={{
          background: backgroundColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '20px',
          padding: { xs: '20px', md: '32px' },
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Left Blue Stripe */}
        <Box
          sx={{
            width: '6px',
            borderRadius: '20px 0 0 20px',
            height: '100%',
            background: leftStripeColor,
            position: 'absolute',
            left: 0,
            top: 0,
          }}
        />

        {/* Rows */}
        <Box display="flex" flexDirection="column" gap="20px">
          {rows.map((row, i) => (
            <Box
              key={row?.label}
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: `${labelWidth} 1fr` },
                columnGap: { md: '50px' },
                rowGap: '2px',
                alignItems: 'flex-start',
              }}
            >
              {/* LABEL */}
              <Typography
                fontWeight={500}
                color={labelColor}
                sx={{
                  whiteSpace: 'normal',
                  wordBreak: 'break-word',
                  fontFamily: 'DM Sans',
                }}
              >
                {row.label}
              </Typography>

              {/* VALUE */}
              <Typography
                color={valueColor}
                sx={{
                  wordBreak: 'break-word',
                  fontFamily: 'DM Sans',
                  fontSize: '15px',
                }}
              >
                {row.value || '-'}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Mobile Bottom Edit Button */}
      {onEdit && (
        <Button
          variant="outlined"
          onClick={onEdit}
          sx={{
            display: { xs: 'block', md: 'none' },
            marginTop: '16px',
            width: '100%',
            padding: '12px 0',
            borderRadius: '12px',
            background: 'rgba(222,242,255,1)',
            border: 'none',
            color: 'rgba(1, 173, 239, 1)',
            fontWeight: 600,
            fontSize: '16px',
            textTransform: 'none',
            '&:hover': {
              background: 'rgba(200,236,255,1)',
              border: 'none',
            },
          }}
        >
          Edit
        </Button>
      )}
    </Box>
  );
};

export default DetailSection;

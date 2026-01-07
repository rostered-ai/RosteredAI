import { Box, Typography } from '@mui/material';
import React from 'react';

const NoAccessContent = () => {
  return (
    <Box
      sx={{
        height: '100%',
        py: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        textAlign: 'center',
      }}
    >
      {/* Heading */}
      <Typography
        variant="h1"
        sx={{
          fontSize: '96px',
          fontWeight: 700,
          color: '#E6F7FD',
          WebkitTextStroke: '2px #00A0E3',
          // WebkitTextFillColor: 'transparent',
          mb: 2,
        }}
      >
        Access Denied
      </Typography>

      {/* Sub-heading bold */}
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
        You do not have permission to view this page.
      </Typography>

      {/* Description */}
      <Typography
        variant="body1"
        sx={{ color: 'text.secondary', maxWidth: '700px', mb: 4 }}
      >
        Your current role does not include access to this feature or module. If
        you believe you should have access, please contact your manager or
        system administrator.
      </Typography>
    </Box>
  );
};

export default NoAccessContent;

import React from 'react';
import { Box, Typography, Link } from '@mui/material';

type Props = {
  readonly children: React.ReactNode;
  readonly link?: { href: string; label: string } | null;
};

export default function InformationMessage({ children, link }: Props) {
  return (
    <Box
      sx={{
        background: '#fff4e6',
        border: '1px solid rgba(255, 152, 0, 1)',
        borderRadius: '8px',
        padding: '14px 16px',
        marginTop: '8px',
      }}
    >
      <Typography
        variant="body2"
        component="div"
        sx={{ whiteSpace: 'pre-wrap' }}
      >
        {children}
      </Typography>

      {link && (
        <Link
          href={link.href}
          target="_blank"
          rel="noreferrer"
          sx={{
            display: 'inline-block',
            marginTop: '8px',
            color: 'rgba(255, 152, 0, 1)',
            fontWeight: 500,
            fontSize: '14px',
            borderBottom: '1.5px solid rgba(255, 152, 0, 1)',
            textDecoration: 'none',
            '&:hover': {
              color: '#f0a55c', // slightly lighter version
            },
          }}
        >
          {link.label}
        </Link>
      )}
    </Box>
  );
}

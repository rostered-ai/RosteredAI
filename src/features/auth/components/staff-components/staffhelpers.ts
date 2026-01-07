import { styled, Tab } from '@mui/material';

export const StyledTab = styled(Tab)(() => ({
  alignItems: 'flex-start',
  textTransform: 'none',
  height: 40,
  width: '100%',
  border: '1px #01ADEF solid',
  backgroundColor: '#ffff',
  borderRadius: '12px',
  padding: '24px',
  fontSize: 14,
  fontFamily: 'DM Sans !important',
  fontWeight: 600,
  transition: 'all 0.2s ease-in-out',
  '& p': {
    color: '#00000',
  },
  '& svg': {
    color: '#00000',
  },
  '&.Mui-selected, &:hover': {
    backgroundColor: '#01ADEF',
    '& p': {
      color: '#ffff',
    },
    '& img': {
      filter: 'brightness(10)',
    },
  },
}));

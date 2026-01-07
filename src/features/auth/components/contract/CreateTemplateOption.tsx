import { Box, Menu } from '@mui/material';

import { CreateTemplateOptionProps } from './types';

const CreateTemplateOption = ({ menuState }: CreateTemplateOptionProps) => {
  return (
    <Menu
      open={menuState.isOpen}
      anchorEl={menuState.anchorEl}
      onClose={menuState.closeMenu}
      MenuListProps={{
        'aria-labelledby': 'basic-button',
      }}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'center',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'center',
      }}
      sx={{
        '& .MuiPaper-root': {
          width: '470px',
          borderRadius: '12px',
          marginTop: 2,
          boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)', // Soft shadow
        },
      }}
    >
      <Box
        sx={{
          backgroundColor: '#fff',
          borderRadius: '8px',
          border: '1px solid #E1E5E9',
          color: '#222222',
          fontSize: '16px',
          fontWeight: 500,
        }}
      >
        <Box
          sx={{
            padding: '16px',
            cursor: 'pointer',
            '&:hover': {
              backgroundColor: '#E6F7FD',
              borderRadius: '4px',
              color: '#01ADEF',
            },
          }}
          onClick={() => {
            menuState.setDocumentType('existing');
            menuState.closeMenu();
          }}
        >
          Upload and Customise an Existing Contract Document
        </Box>

        <Box
          sx={{
            height: '1px',
            backgroundColor: '#E1E5E9',
            width: '100%',
          }}
        ></Box>

        <Box
          sx={{
            padding: '16px',
            cursor: 'pointer',
            '&:hover': {
              backgroundColor: '#E6F7FD',
              borderRadius: '4px',
              color: '#01ADEF',
            },
          }}
          onClick={() => {
            menuState.setDocumentType('scratch');
            menuState.closeMenu();
          }}
        >
          Create a Contract Document from Scratch
        </Box>
      </Box>
    </Menu>
  );
};

export default CreateTemplateOption;

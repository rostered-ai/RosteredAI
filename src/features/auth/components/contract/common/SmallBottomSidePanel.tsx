import React from 'react';
import { FormHelperText, Grid, TextField } from '@mui/material';
import BottomSlideModal from '@/components/ui/off-canvas/bottom-slide-model';
import { SmallBottomSidePanelProps, WidthOption } from './types';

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

const SmallBottomSidePanel = ({
  open,
  onClose,
  title,
  width,
  showHeader,
  showOverlay,
  checkboxValue,
  actions,
  animationDuration,
  checkboxLabel,
  onCheckboxChange,
  hideChildren,
  isBackground,
  requiredSign,
}: SmallBottomSidePanelProps) => {
  return (
    <BottomSlideModal
      open={open}
      onClose={onClose}
      //   title={title}
      width={getWidthValue(width)}
      showOverlay={showOverlay}
      actions={actions}
      animationDuration={animationDuration}
      checkboxLabel={checkboxLabel}
      checkboxValue={checkboxValue}
      onCheckboxChange={onCheckboxChange}
      hideChildren={hideChildren}
      showHeader={showHeader}
      isBackground={isBackground}
    >
      <div className="container h-full pr-0 pl-0 bg-[#F4FCFF]">
        <Grid container rowSpacing={2}>
          <Grid sx={{ xs: 12, width: '100%' }}>
            <p className="mb-2 -mt-2 text-start text-xl font-semibold">
              {title}{' '}
              {requiredSign ? <span className="text-red-500">*</span> : ''}
            </p>
            <div className="mb-8 rounded-2xl border border-[#F3F3F3] bg-white p-8">
              <TextField
                placeholder="Enter Text Here"
                multiline
                minRows={4}
                fullWidth
                value={''}
                onChange={(_e) => {}}
                error={false}
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '10px',
                    '& fieldset': {
                      borderRadius: '10px',
                    },
                    '&:hover fieldset': {
                      borderRadius: '10px',
                    },
                    '&.Mui-focused fieldset': {
                      borderRadius: '10px',
                    },
                  },
                  '& textarea::placeholder': {
                    color: '#222',
                    opacity: 0.5,
                    fontSize: '16px',
                    fontWeight: 400,
                    fontFamily: 'DM Sans',
                    lineHeight: '100%',
                  },
                }}
              />
              <FormHelperText sx={{ marginLeft: 0 }} error={false}>
                {false ? 'Please provide a reason for declining.' : ''}
              </FormHelperText>
            </div>
          </Grid>
        </Grid>
      </div>
    </BottomSlideModal>
  );
};

export default SmallBottomSidePanel;

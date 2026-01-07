import React from 'react';
import { Card, Typography } from '@mui/material';

const CustomFields: React.FC = () => {
  return (
    <Card
      variant="outlined"
      sx={{
        margin: '20px 0 0 0',
        '&.MuiCard-root': {
          borderRadius: '15px 15px 10px 10px',
        },
      }}
    >
      <Typography
        sx={{
          fontFamily: 'DM Sans',
          fontSize: '20px',
          fontWeight: '600',
          color: '#222222',
          padding: '15px 20px',
          backgroundColor: '#FAFAFA',
          borderBottom: '1px solid #E4E4E4',
        }}
      >
        Custom Fields
      </Typography>

      <div className="customFields">
        <Typography
          sx={{
            display: 'grid',
            fontFamily: 'DM Sans',
            fontSize: '12px',
            color: '#222222',
            padding: '15px 20px',
          }}
        >
          <span className="mb-4">
            You can add custom fields to your template.
          </span>
          <span className="mb-4">
            {`For example, if you want to include a new employee's job title,
              you can add it with {{ job_title }}.`}
          </span>
          <span>
            You'll be prompted to fill in the field before sending the template.
          </span>
        </Typography>
      </div>
    </Card>
  );
};

export default CustomFields;

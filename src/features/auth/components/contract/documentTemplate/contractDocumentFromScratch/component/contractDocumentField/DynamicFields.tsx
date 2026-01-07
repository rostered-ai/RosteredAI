import React, { useState } from 'react';
import {
  TextField,
  InputAdornment,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Autocomplete,
} from '@mui/material';
import CopyIconImage from '@/assets/copyIconImage.svg';
import RightIconImage from '@/assets/rightIcon.svg';
import SearchIcon from '@/assets/SearchTagIcon.svg';
import CloseIcon from '@mui/icons-material/Close';

interface DynamicFieldsProps {
  isPreview: boolean;
  insertDynamicField: (field: string) => void;
  dynamicFieldList: any[];
}

const DynamicFields: React.FC<DynamicFieldsProps> = ({
  isPreview,
  insertDynamicField,
  dynamicFieldList = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState<{
    value: string;
    group: string;
  } | null>(null);

  const dynamicFieldGroup = Array.isArray(dynamicFieldList)
    ? dynamicFieldList.flatMap((fieldType) =>
        (fieldType.dynamicFields || []).map((field: any) => ({
          value: field.fieldName,
          group: fieldType.category,
        })),
      )
    : [];

  return (
    <>
      <Autocomplete
        disablePortal
        options={dynamicFieldGroup}
        groupBy={(option) => option.group}
        getOptionLabel={(option) => option.value}
        sx={{
          width: '100%',
          '& .MuiOutlinedInput-root': {
            paddingRight: '20px !important',
            borderRadius: '10px',
            height: '44px',
          },
        }}
        size="small"
        popupIcon={null}
        clearIcon={null}
        value={selected}
        inputValue={searchTerm}
        onInputChange={(event, newInputValue) => {
          setSearchTerm(newInputValue);
        }}
        onChange={(event, newValue) => {
          setSelected(newValue);
          if (newValue) {
            insertDynamicField(newValue.value);
          }
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Search Fields"
            slotProps={{
              input: {
                ...params.InputProps,
                endAdornment: (
                  <>
                    <InputAdornment position="end">
                      {searchTerm ? (
                        <CloseIcon
                          sx={{ fontSize: 18, cursor: 'pointer' }}
                          onClick={() => {
                            setSearchTerm('');
                            setSelected(null);
                          }}
                        />
                      ) : (
                        <img
                          src={SearchIcon}
                          alt="search"
                          style={{
                            width: '16px',
                            height: '16px',
                          }}
                        />
                      )}
                    </InputAdornment>
                    {params.InputProps.endAdornment}
                    {''}
                  </>
                ),
              },
            }}
          />
        )}
      />

      <Typography
        sx={{
          fontFamily: 'DM Sans',
          fontSize: '12px',
          color: '#222222',
          paddingTop: '15px',
        }}
      >
        Dynamic Fields are recommended to insert dynamic information into a
        contract. A Dynamic Field looks like this:
      </Typography>

      <div className="copyTag mt-4 mb-4">
        {`{{name}}`}
        <img alt="micro" src={CopyIconImage} />
      </div>

      <Typography
        sx={{
          fontFamily: 'DM Sans',
          fontSize: '14px',
          color: '#222222',
          fontWeight: '500',
          marginBottom: '15px',
        }}
      >
        Here are the Dynamic Fields currently available:
      </Typography>

      {dynamicFieldList.length > 0
        ? dynamicFieldList.map((item, index) => {
            return (
              <Accordion
                key={item.category}
                disableGutters
                elevation={0}
                sx={{
                  '&::before': {
                    display: 'none',
                  },
                  mb: index < dynamicFieldList.length - 1 ? 2 : 0,
                }}
              >
                <AccordionSummary
                  sx={{
                    background: '#F3F3F3',
                    borderRadius: '14px',
                    boxShadow: 'none',
                    '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
                      transform: 'rotate(90deg)',
                    },
                  }}
                  expandIcon={<img alt="micro" src={RightIconImage} />}
                >
                  <Typography
                    component="span"
                    sx={{
                      fontFamily: 'DM Sans',
                      fontWeight: '500',
                    }}
                  >
                    {item.category}
                  </Typography>
                </AccordionSummary>

                <AccordionDetails
                  sx={{
                    border: '1px solid #F3F3F3',
                    borderRadius: '14px',
                    padding: '20px',
                    margin: '10px 0 0px 0',
                  }}
                >
                  <div className="copyTagList">
                    {Array.isArray(item?.dynamicFields) &&
                    item.dynamicFields.length > 0
                      ? item.dynamicFields.map((field: any) => (
                          <button
                            disabled={isPreview}
                            type="button"
                            className="copyTag"
                            key={`field-${field.fieldName}`}
                            onClick={() => insertDynamicField(field.fieldName)}
                          >
                            {field.fieldName}
                            <img alt="micro" src={CopyIconImage} />
                          </button>
                        ))
                      : 'No fields available'}
                  </div>
                </AccordionDetails>
              </Accordion>
            );
          })
        : 'No fields available'}
    </>
  );
};

export default DynamicFields;

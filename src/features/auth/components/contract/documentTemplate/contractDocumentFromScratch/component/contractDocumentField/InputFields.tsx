import React, { useState } from 'react';
import { TextField, InputAdornment, Typography } from '@mui/material';
import TextIcon from '@/assets/icons/TextIcon.svg';
import SignatureIcon from '@/assets/icons/SignatureIcon.svg';
import DateIcon from '@/assets/icons/DateIcon.svg';
import CheckBoxIcon from '@/assets/icons/CheckBoxIcon.svg';
import DragIcon from '@/assets/icons/DragIcon.svg';
import SearchIcon from '@/assets/SearchTagIcon.svg';
import { InputFieldsProps } from '../../type';
import CloseIcon from '@mui/icons-material/Close';

type FieldType = {
  title: string;
  type: string;
  count: number;
};

const InputFields: React.FC<InputFieldsProps> = ({
  isPreview,
  usedFields,
  insertInputField,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const fieldLists = [
    {
      title: 'Text',
      icon: TextIcon,
    },
    {
      title: 'Signature',
      icon: SignatureIcon,
    },
    {
      title: 'Date',
      icon: DateIcon,
    },
    {
      title: 'Checkbox',
      icon: CheckBoxIcon,
    },
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const filteredFieldLists = fieldLists.filter(({ title }) =>
    title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const insertInputFieldCheck = (title: string, icon: string) => {
    let result = usedFields.filter((item) => item.title === title);
    let count = result.length + 1;
    insertInputField(
      title,
      icon,
      getSelectedField(title, count),
      getSelectedId(title, count),
      getSelectedName(title, count),
      '',
      true,
    );
  };

  const getSelectedField = (title: string, count: number) => {
    let field: FieldType = { title, type: '', count };
    switch (title) {
      case 'Text':
        field = { title, type: 'text', count };
        break;
      case 'Signature':
        field = { title, type: 'signature', count };
        break;
      case 'Date':
        field = { title, type: 'date', count };
        break;
      case 'Checkbox':
        field = { title, type: 'checkbox', count };
        break;
    }
    return field;
  };

  const getSelectedId = (title: string, count: number) => {
    let field = '';
    switch (title) {
      case 'Text':
        field = `text-${count}`;
        break;
      case 'Signature':
        field = `signature-${count}`;
        break;
      case 'Date':
        field = `date-${count}`;
        break;
      case 'Checkbox':
        field = `checkbox-${count}`;
        break;
    }
    return field;
  };

  const getSelectedName = (title: string, count: number) => {
    let field = '';
    switch (title) {
      case 'Text':
        field = `Text ${count}`;
        break;
      case 'Signature':
        field = `Signature ${count}`;
        break;
      case 'Date':
        field = `Date ${count}`;
        break;
      case 'Checkbox':
        field = `Checkbox ${count}`;
        break;
    }
    return field;
  };

  return (
    <>
      <TextField
        placeholder="Search Fields"
        fullWidth
        size="small"
        variant="outlined"
        value={searchTerm}
        onChange={handleSearchChange}
        sx={{
          '& .MuiOutlinedInput-root': {
            paddingRight: '20px !important',
            borderRadius: '10px',
            height: '44px',
          },
        }}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                {searchTerm ? (
                  <CloseIcon
                    sx={{ fontSize: 18, cursor: 'pointer' }}
                    onClick={() => {
                      setSearchTerm('');
                    }}
                  />
                ) : (
                  <img
                    src={SearchIcon}
                    alt="search"
                    style={{
                      width: '18px',
                      height: '18px',
                    }}
                  />
                )}
              </InputAdornment>
            ),
          },
        }}
      />

      <div className="customInputFields">
        {filteredFieldLists.length > 0 ? (
          filteredFieldLists.map(({ title, icon }, index) => (
            <button
              type="button"
              className="inputField"
              disabled={isPreview}
              key={title}
              onClick={() => insertInputFieldCheck(title, icon)}
            >
              <span className="fieldIcon">
                <img
                  src={icon}
                  alt={title}
                  style={{
                    width: '24px',
                    height: '24px',
                  }}
                />
                {title}
              </span>
              <span className="dragIcon">
                <img
                  src={DragIcon}
                  alt={title}
                  style={{
                    width: '14px',
                    height: '14px',
                  }}
                />
              </span>
            </button>
          ))
        ) : (
          <Typography
            sx={{
              fontFamily: 'DM Sans',
              fontSize: '12px',
              color: '#222222',
            }}
          >
            No input field found.
          </Typography>
        )}
      </div>
    </>
  );
};

export default InputFields;

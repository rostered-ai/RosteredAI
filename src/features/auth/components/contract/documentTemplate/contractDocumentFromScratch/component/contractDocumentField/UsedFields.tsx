import React, { useEffect, useRef, useState } from 'react';
import { Card, Typography, TextField } from '@mui/material';
import DragIcon from '@/assets/icons/DragIcon.svg';
import EditIcon from '@/assets/icons/EditIcon.svg';
import DeleteIcon from '@/assets/icons/DeleteIcon.svg';
import SettingIcon from '@/assets/icons/SettingIcon.svg';
import { UsedFieldsProps } from '../../type';
import CustomCheckbox from '@/components/fields/CustomCheckbox';
import { iconsMap } from '@/utils/icons';
import UsedFieldSettings from './UsedFieldSettings';

interface EditFieldState {
  value: string;
  required: boolean;
}

const UsedFields: React.FC<UsedFieldsProps> = ({
  isPreview,
  usedFields,
  deleteInputField,
  updateInputField,
  updateInputValidation,
}) => {
  const [isOpenEdit, setIsOpenEdit] = useState('');
  const [editFields, setEditFields] = useState<{
    [key: string]: EditFieldState;
  }>({});
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [openField, setOpenField] = useState<string | null>(null);

  const editRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (editRef.current && !editRef.current.contains(event.target as Node)) {
        // Delay to let onBlur trigger first
        setTimeout(() => {
          if (isOpenEdit) {
            setIsOpenEdit('');
          }
        }, 100);
      }
    }

    if (isOpenEdit) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpenEdit]);

  const openEditOption = (nameId: string) => {
    setIsOpenEdit(nameId);
    if (!editFields[nameId]) {
      setEditFields((prev) => ({
        ...prev,
        [nameId]: { value: '', required: true },
      }));
    }
  };

  const handleUpdateValue = (value: string, name: string, nameId: string) => {
    const fieldState = editFields[nameId];
    if (!fieldState) return;
    updateInputField(
      nameId,
      value === undefined || value === '' ? name : value,
      fieldState.required,
    );
    setIsOpenEdit('');
  };

  const handleChange = (
    nameId: string,
    key: string,
    newValue: string | boolean,
  ) => {
    setEditFields((prev) => ({
      ...prev,
      [nameId]: {
        ...prev[nameId],
        [key]: newValue,
      },
    }));
  };

  const handleCheckbox = (
    nameId: string,
    key: string,
    newValue: boolean,
    name: string,
  ) => {
    const fieldState = editFields[nameId];
    if (!fieldState) return;

    handleChange(nameId, key, newValue);
    updateInputField(
      nameId,
      fieldState.value === undefined || fieldState.value === ''
        ? name
        : fieldState.value,
      newValue,
    );
    setIsOpenEdit('');
  };

  const handleValidation = (
    nameId: string,
    validationName: string,
    pattern: string,
    name: string,
  ) => {
    updateInputValidation(nameId, validationName, pattern, name);
  };

  const handleClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    nameId: string,
  ) => {
    if (!editFields[nameId]) {
      setEditFields((prev) => ({
        ...prev,
        [nameId]: { value: '', required: true },
      }));
    }
    setAnchorEl(event.currentTarget);
    setOpenField(nameId);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setOpenField(null);
  };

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
        Used Fields
      </Typography>

      <div className="usedFields">
        {usedFields.map(
          ({ title, icon, nameId, name, updatedName, pattern }, index) => {
            const fieldState = editFields[nameId] || {
              value: '',
              required: true,
            };
            const iconName = iconsMap[icon];

            return (
              <div className="usedInputField" key={`field-${title}-${index}`}>
                <span className="usedFieldIcon">
                  <img
                    src={iconName}
                    alt={title}
                    style={{
                      width: '24px',
                      height: '24px',
                    }}
                  />

                  {isOpenEdit === nameId ? (
                    <div ref={editRef}>
                      <TextField
                        disabled={isPreview}
                        placeholder={updatedName === '' ? name : updatedName}
                        fullWidth
                        size="small"
                        variant="outlined"
                        value={fieldState.value}
                        onChange={(e) =>
                          handleChange(nameId, 'value', e.target.value)
                        }
                        onBlur={(e) => {
                          if (
                            editRef.current &&
                            !editRef.current.contains(e.relatedTarget as Node)
                          ) {
                            handleUpdateValue(fieldState.value, name, nameId);
                          }
                        }}
                        autoFocus
                      />
                    </div>
                  ) : (
                    <>
                      <span>{updatedName === '' ? name : updatedName}</span>
                      <button
                        disabled={isPreview}
                        type="button"
                        className="inputField usedFieldEditAction"
                        key={`edit-${nameId}`}
                        onClick={() => openEditOption(nameId)}
                      >
                        <img
                          src={EditIcon}
                          alt={title}
                          style={{
                            width: '14px',
                            height: '14px',
                          }}
                        />
                      </button>
                    </>
                  )}
                </span>
                {isOpenEdit === nameId ? (
                  <CustomCheckbox
                    label="Require"
                    checked={fieldState.required}
                    onChange={(checked) =>
                      handleCheckbox(nameId, 'required', checked, name)
                    }
                  />
                ) : (
                  <span className="usedFieldAction">
                    <div className="usedActionIcon">
                      <button
                        aria-describedby={
                          openField === nameId ? nameId : undefined
                        }
                        disabled={isPreview}
                        type="button"
                        className="inputField"
                        key={`setting-${nameId}`}
                        onClick={(e) => handleClick(e, nameId)}
                      >
                        <img
                          src={SettingIcon}
                          alt={title}
                          style={{
                            width: '14px',
                            height: '14px',
                          }}
                        />
                      </button>
                      <UsedFieldSettings
                        title={title}
                        id={openField === nameId ? nameId : undefined}
                        open={openField === nameId}
                        anchorEl={anchorEl}
                        required={fieldState.required}
                        pattern={pattern}
                        handleClose={handleClose}
                        handleRequired={(checked) =>
                          handleCheckbox(nameId, 'required', checked, name)
                        }
                        handleValidation={(validationName, pattern) =>
                          handleValidation(
                            nameId,
                            validationName,
                            pattern,
                            name,
                          )
                        }
                      />

                      <button
                        disabled={isPreview}
                        type="button"
                        className="inputField"
                        key={`delete-${nameId}`}
                        onClick={() => deleteInputField(nameId)}
                      >
                        <img
                          src={DeleteIcon}
                          alt={title}
                          style={{
                            width: '14px',
                            height: '14px',
                          }}
                        />
                      </button>
                    </div>
                  </span>
                )}
                <span className="usedDragIcon">
                  <img
                    src={DragIcon}
                    alt={title}
                    style={{
                      width: '14px',
                      height: '14px',
                    }}
                  />
                </span>
              </div>
            );
          },
        )}
      </div>
    </Card>
  );
};

export default UsedFields;

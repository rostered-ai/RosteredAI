import { FormHelperText, Grid2 as Grid, Tooltip } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { getAdminAI } from '@/lib/auth';

import DeleteTagIcon from '../../../../assets/DeleteTagIcons.svg';
import IconTooltip from '../../../../assets/IconTooltip.svg';
import ColorPickerTextField from '../../../../components/ui/color-picker/colorpickertextfield';
import { useAddUpdateTag } from '../api/add-update-tag';

import { useRefetchData } from './admin-store';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
interface UserData {
  TenantID?: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  phone: string;
  tenantId: string;
  addTagAndColors: string;
}
interface AddUserDialogProps {
  open: boolean;
  onClose: () => void;
  userData: UserData;
}

interface Tags {
  tag: string;
  color: string;
}
const AddUpdateTagDialog: React.FC<AddUserDialogProps> = ({
  open,
  onClose,
  userData,
}) => {
  const [color, setColor] = useState('#FFEBEE');
  const [allvalue, setAllvalue] = useState<Tags[]>([]);
  const [tagError, setTagError] = useState<string>('');

  const handleRemove = (event: any, index: any) => {
    event.preventDefault();
    const oldValues = [...allvalue];
    oldValues.splice(index, 1);
    setAllvalue(oldValues);
  };
  const admin = getAdminAI();
  const { setRefetchData } = useRefetchData();

  const validateTags = (): boolean => {
    if (allvalue.length === 0) {
      setTagError('At Least One Tag Is Required');
      return false;
    }

    return true;
  };

  useEffect(() => {
    if (userData.addTagAndColors) {
      const formatData = userData.addTagAndColors.split(',').map((item) => {
        const [tag, color] = item.split('-');
        return { tag, color };
      });

      setAllvalue(formatData);
    }
  }, [userData]);

  const addUpdateTag = useAddUpdateTag({
    mutationConfig: {
      onSuccess: () => {
        setRefetchData();
        toast.success('Tag Updated Successfully');
        onClose();
      },
    },
  });

  const handleTags = () => {
    if (!validateTags()) {
      console.log('comee');
      return;
    }
    const formattedString = allvalue
      .map((item) => `${item.tag}-${item.color}`)
      .join(',');
    addUpdateTag.mutate({
      data: {
        tenantId: userData.tenantId?.toString(),
        addTagAndColors: formattedString,
        modifiedBy: admin?.id,
      },
    });
  };
  return (
    <PrimaryOffCanvas
      title="Add / Update Tag"
      open={open}
      onClose={onClose}
      width="xl"
      actions={[
        {
          label: 'Cancel',
          onClick: onClose,
          variant: 'dark',
          disabled: addUpdateTag.isPending,
        },
        {
          label: addUpdateTag.isPending ? 'Saving...' : 'Save Tag',
          onClick: handleTags,
          variant: 'primary',
          disabled: addUpdateTag.isPending,
        },
      ]}
    >
      {/* // <MuiDialog 
    //   title="Add / Update Tag"
    //   open={open}
    //   onClose={onClose}
    //   actions={[
    //     {
    //       label: 'Cancel',
    //       onClick: onClose,
    //       variant: 'dark',
    //       disabled: addUpdateTag.isPending,
    //     },
    //     {
    //       label: addUpdateTag.isPending ? 'Saving...' : 'Save Tag',
    //       onClick: handleTags,
    //       variant: 'primary',
    //       disabled: addUpdateTag.isPending,
    //     },
    //   ]}
    // >*/}
      <div className="form-container min-w-64 md:min-w-96">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 6, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group">
              <label
                htmlFor="#tenantArea"
                style={{ display: 'block' }}
                className="form-label"
              >
                Add Tags with Color
                <span style={{ color: 'red' }}>*</span>
                <Tooltip title="Hit enter to add tags." arrow>
                  <span
                    style={{
                      margin: '0px 0px 5px 5px',
                      display: 'inline-block',
                      verticalAlign: 'middle',
                    }}
                  >
                    <img
                      src={IconTooltip}
                      alt="info-button"
                      style={{ width: '14px', height: '14px' }}
                    />
                  </span>
                </Tooltip>
              </label>
              <ColorPickerTextField
                setAllvalue={(
                  newValuesOrUpdater:
                    | { tag: string; color: string }[]
                    | ((
                        prev: { tag: string; color: string }[],
                      ) => { tag: string; color: string }[]),
                ) => {
                  const resolvedNewValues =
                    typeof newValuesOrUpdater === 'function'
                      ? newValuesOrUpdater(allvalue)
                      : newValuesOrUpdater;

                  const newTag =
                    resolvedNewValues[resolvedNewValues.length - 1];

                  const trimmedTag = String(newTag.tag).trim();

                  if (trimmedTag === '') {
                    setTagError('Tag cannot be empty or whitespace.');
                    return;
                  }

                  const isDuplicate = allvalue.some(
                    (item) =>
                      String(item.tag).trim().toLowerCase() ===
                      String(newTag.tag).trim().toLowerCase(),
                  );

                  if (isDuplicate) {
                    setTagError(
                      `"${newTag.tag}" tag already exists. Please choose a different tag.`,
                    );

                    return;
                  }

                  setTagError('');
                  setAllvalue([...allvalue, newTag]);
                }}
                errorMessageDefault={false}
                errorMessage={tagError}
                color={color}
                setColor={setColor}
              />

              {tagError && <FormHelperText error>{tagError}</FormHelperText>}
            </div>
          </Grid>
          <Grid container sx={{ marginTop: '-25px' }} spacing={1}>
            {allvalue.map((value: any, index: any) => {
              return (
                <Grid key={index}>
                  <div
                    style={{
                      backgroundColor: value.color,
                    }}
                    className="mx-1 flex items-center  gap-2 rounded-3xl
                            p-1 pl-4 "
                  >
                    {value.tag}{' '}
                    <button
                      className="rounded-full bg-white p-1 py-1.5"
                      onClick={(event: any) => handleRemove(event, index)}
                    >
                      <img className="size-4" src={DeleteTagIcon} alt="" />
                    </button>
                  </div>
                </Grid>
              );
            })}
          </Grid>
        </Grid>
      </div>
      {/* </MuiDialog> */}
    </PrimaryOffCanvas>
  );
};

export default AddUpdateTagDialog;

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import ControllerTextField from '@/features/auth/components/location-area/updatedAddLocation/ControllerTextField';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import {
  Box,
  Checkbox,
  CircularProgress,
  Divider,
  TextareaAutosize,
  Typography,
} from '@mui/material';
import { FieldLimits } from '@/constants/fieldLimits';
import { useEffect } from 'react';
import {
  fetchPermissionRolesRoles,
  savePermission,
} from '../../redux/permission.actions';
import { useAppDispatch } from '@/app/hooks';
import { getUserAI } from '@/lib/auth';
import { useSelector } from 'react-redux';
import {
  selectPermissionRoleLoading,
  selectPermissionsRole,
} from '../../redux/permission.slice';
import {
  ManagePermissionCreateAndUpdateProp,
  PermissionKey,
  RoleFormData,
} from '../type';
import { toast } from 'react-toastify';
import classes from '../../../../tenant-components/TenantRegistrationMain.module.css';
import {
  RolePermissionFormValues,
  RolePermissionSchema,
} from '../validation/rolePermission.schema';
import { zodResolver } from '@hookform/resolvers/zod';

export const ManagePermission = ({
  open,
  setOpen,
  setEdit,
  edit,
  getPermissionListApiCall,
}: ManagePermissionCreateAndUpdateProp) => {
  const user = getUserAI();
  const dispatch = useAppDispatch();
  const { permissions, description, name, isDefault } = useSelector(
    selectPermissionsRole,
  );
  const loading = useSelector(selectPermissionRoleLoading);

  const {
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
    reset,
    trigger,
  } = useForm<RolePermissionFormValues>({
    resolver: zodResolver(RolePermissionSchema),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: {
      role: '',
      description: '',
      permissions: [],
    },
  });

  const { fields, replace } = useFieldArray({
    control,
    name: 'permissions',
  });

  useEffect(() => {
    if (user?.tenantId) {
      dispatch(
        fetchPermissionRolesRoles({
          tenantId: user?.tenantId,
          roleId: edit?.editId ?? '',
        }),
      );
    }
  }, [dispatch, user?.tenantId]);

  useEffect(() => {
    if (permissions?.length) {
      const formatted = permissions?.map((moduleItem: any) => {
        const parentPage = moduleItem.pages.find(
          (p: any) => p.pageSection === null,
        );

        return {
          module: moduleItem.module,
          slug: parentPage?.slug ?? '',
          canManage: parentPage?.canManage ?? false,
          canView: parentPage?.canView ?? false,
          canDelete: parentPage?.canDelete ?? false,
          canDisplay: parentPage?.canDisplay ?? false,
          permissionId: parentPage?.permissionId,
          tblModuleId: parentPage?.tblModuleId,
          tooltip: parentPage?.tooltip,
          children: moduleItem.pages
            .filter((p: any) => p.pageSection !== null)
            .map((child: any) => ({
              pageSection: child.pageSection,
              slug: child.slug,
              canManage: child.canManage,
              canView: child.canView,
              canDelete: child.canDelete,
              canDisplay: child.canDisplay,
              permissionId: child.permissionId,
              tblModuleId: child.tblModuleId,
              tooltip: child.tooltip,
            })),
        };
      });

      // If we're editing an existing role, prefill role & description + permissions
      if (edit?.editFlow) {
        reset({
          role: name ?? '',
          description: description ?? '',
          permissions: formatted || [],
        });
      } else {
        // Create flow: do NOT reset role/description (preserve user input).
        // Only set the permissions array so we don't overwrite role text the user might be typing.
        replace(formatted);
      }
    }
  }, [edit?.editFlow, permissions, reset, replace, name, description]);

  const handleParentChange = async (
    parentIndex: number,
    key: PermissionKey,
    value: boolean,
  ) => {
    setValue(`permissions.${parentIndex}.${key}`, value, {
      shouldValidate: true,
    });

    const children = watch(`permissions.${parentIndex}.children`);
    children?.forEach((_, childIndex) => {
      setValue(
        `permissions.${parentIndex}.children.${childIndex}.${key}`,
        value,
        { shouldValidate: true },
      );
    });

    await trigger('permissions');
  };

  const handleChildChange = async (parentIndex: number, key: PermissionKey) => {
    const children = watch(`permissions.${parentIndex}.children`);

    const parentVal = !!children?.some((c: any) => c[key]);

    setValue(`permissions.${parentIndex}.${key}`, parentVal, {
      shouldValidate: true,
    });

    await trigger('permissions');
  };

  const transformToPermissionPayload = (
    formData: RoleFormData,
    tenantId: string,
    userId: string,
  ) => {
    const flattenPermissions = formData?.permissions?.flatMap((moduleItem) => {
      const parentPermission = {
        tblPermissionId: moduleItem.permissionId,
        tblModuleId: moduleItem.tblModuleId, // ⭐ FIXED — USE ID FROM FORM
        canManage: moduleItem.canManage,
        canView: moduleItem.canView,
        canDelete: moduleItem.canDelete,
        canDisplay: moduleItem.canDisplay,
      };

      const childPermissions = moduleItem?.children?.map((child) => ({
        tblPermissionId: child.permissionId,
        tblModuleId: child.tblModuleId, // ⭐ FIXED — USE ID FROM FORM
        canManage: child.canManage,
        canView: child.canView,
        canDelete: child.canDelete,
        canDisplay: child.canDisplay,
      }));

      return [parentPermission, ...childPermissions];
    });

    const now = new Date().toISOString();

    return {
      roleId: edit?.editId ?? '00000000-0000-0000-0000-000000000000',
      name: formData.role,
      description: formData.description,
      isDefault: isDefault || false,
      tblTenantId: tenantId,
      permissions: flattenPermissions,
      createdBy: userId,
      createdDate: now,
      modifiedBy: userId,
      modifiedDate: now,
    };
  };

  const onSubmit = async (data: RolePermissionFormValues) => {
    const payload = transformToPermissionPayload(
      data as RoleFormData,
      user?.tenantId,
      user?.id!,
    );
    const result = await dispatch(savePermission(payload));
    if (result.meta.requestStatus === 'fulfilled') {
      const data: any = result.payload as { message: string };
      toast.success(data.message || data?.data?.message);
      handleClose();
      getPermissionListApiCall();
    } else {
      const data = result.payload as { message: string };
      toast.error(data.message || 'Something went wrong');
    }
  };

  const renderActions = () => {
    return [
      {
        label: 'Cancel',
        variant: 'dark' as const,
        onClick: handleClose,
        type: 'button' as const,
        disabled: false,
      },
      {
        label: edit?.editFlow ? 'Update' : 'Submit',
        onClick: handleSubmit(onSubmit),
        variant: 'primary' as const,
        type: 'submit' as const,
        disabled: false,
      },
    ];
  };

  const handleClose = () => {
    if (setOpen) {
      setOpen(false);
    }
    if (setEdit) {
      setEdit({ editFlow: false, editId: null });
    }
  };

  return (
    <PrimaryOffCanvas
      title={edit?.editFlow ? 'Edit Role' : 'Create New Role'}
      width={'1100px'}
      side="right"
      open={open}
      onClose={handleClose}
      actions={renderActions()}
    >
      {loading ? (
        <CircularProgress className={classes.circularProgress} />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-container manage-permission-form">
            <div className="inner-form-section">
              <div className="form-group">
                <label
                  htmlFor="contracts"
                  className="form-label"
                  style={{ color: '#222222' }}
                >
                  Role <span style={{ color: 'red' }}>*</span>
                </label>
                <ControllerTextField
                  name="role"
                  id="text-business-name"
                  type="text"
                  color="info"
                  size="small"
                  control={control}
                  errors={errors}
                  placeholder="Enter Role Name"
                  maxLength={100}
                  onKeyDown={(e) => {
                    if (['<', '>'].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                />
              </div>
              <div className="form-group">
                <label
                  htmlFor="#address-1"
                  className="form-label"
                  style={{ color: '#222222' }}
                >
                  Description{' '}
                </label>
                <Controller
                  name="description"
                  control={control}
                  // rules={{ required: 'Description is required' }}
                  render={({ field, fieldState }) => (
                    <>
                      <TextareaAutosize
                        {...field}
                        minRows={3}
                        className="custom-leave-textarea autosize-textarea"
                        maxLength={FieldLimits.contractDescription}
                        placeholder="Enter Description"
                      />
                      {fieldState.error && (
                        <p style={{ color: 'red' }}>
                          {fieldState.error.message}
                        </p>
                      )}
                    </>
                  )}
                />
              </div>
            </div>
            {errors.permissions?.root?.message && (
              <Typography color="error" sx={{ mt: 1, fontSize: '0.875rem' }}>
                {errors.permissions.root.message}
              </Typography>
            )}
            <div className="form-group">
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 180px 180px 180px 180px',
                  mt: 2,
                }}
              >
                <Box
                  sx={{
                    p: 3,
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <Typography
                    fontWeight={600}
                    sx={{ fontFamily: 'DM Sans, sans-serif', color: '#222222' }}
                  >
                    Permissions
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 3,
                    bgcolor: '#f7f7f7',
                    textAlign: 'center',
                    fontWeight: 600,
                    fontFamily: 'DM Sans, sans-serif',
                    color: '#222222',
                  }}
                >
                  Display
                </Box>

                <Box
                  sx={{
                    p: 3,
                    bgcolor: '#E6F7FD',
                    textAlign: 'center',
                    fontWeight: 600,
                    fontFamily: 'DM Sans',
                    color: '#222222',
                  }}
                >
                  Manage (Create, Update)
                </Box>

                <Box
                  sx={{
                    p: 3,
                    bgcolor: '#ECFFF7',
                    textAlign: 'center',
                    fontWeight: 600,
                    fontFamily: 'DM Sans, sans-serif',
                    color: '#222222',
                  }}
                >
                  View
                </Box>

                <Box
                  sx={{
                    p: 3,
                    bgcolor: '#FFECEC',
                    textAlign: 'center',
                    fontWeight: 600,
                    fontFamily: 'DM Sans, sans-serif',
                    color: '#222222',
                  }}
                >
                  Delete
                </Box>
                <Divider />
              </Box>
              {fields.map((item: any, index: number) => (
                <Box
                  key={`parent-${index}`}
                  sx={{ fontFamily: 'DM Sans, sans-serif' }}
                >
                  {/* PARENT ROW */}
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 180px 180px 180px 180px',
                    }}
                  >
                    <Box sx={{ p: 2, bgcolor: '#FFFFFF' }}>
                      <Typography
                        fontWeight={600}
                        sx={{ fontFamily: 'DM Sans', color: '#222222' }}
                      >
                        {item.module}
                      </Typography>
                      <Typography
                        fontWeight={300}
                        sx={{
                          fontFamily: 'DM Sans',
                          color: '#222222',
                          fontSize: '0.875rem',
                        }}
                      >
                        {item.tooltip}
                      </Typography>
                    </Box>

                    {/* Display */}
                    <Box sx={{ p: 2, bgcolor: '#f7f7f7', textAlign: 'center' }}>
                      <Controller
                        name={`permissions.${index}.canDisplay`}
                        control={control}
                        render={({ field }) => (
                          <Checkbox
                            {...field}
                            disabled={edit?.editId ? true : false}
                            checked={field.value}
                            onChange={(e) =>
                              handleParentChange(
                                index,
                                'canDisplay',
                                e.target.checked,
                              )
                            }
                          />
                        )}
                      />
                    </Box>

                    {/* Manage */}
                    <Box sx={{ p: 2, bgcolor: '#E6F7FD', textAlign: 'center' }}>
                      <Controller
                        name={`permissions.${index}.canManage`}
                        control={control}
                        render={({ field }) => (
                          <Checkbox
                            {...field}
                            checked={field.value}
                            onChange={(e) =>
                              handleParentChange(
                                index,
                                'canManage',
                                e.target.checked,
                              )
                            }
                          />
                        )}
                      />
                    </Box>

                    {/* View */}
                    <Box sx={{ p: 2, bgcolor: '#ECFFF7', textAlign: 'center' }}>
                      <Controller
                        name={`permissions.${index}.canView`}
                        control={control}
                        render={({ field }) => (
                          <Checkbox
                            {...field}
                            checked={field.value}
                            onChange={(e) =>
                              handleParentChange(
                                index,
                                'canView',
                                e.target.checked,
                              )
                            }
                          />
                        )}
                      />
                    </Box>

                    {/* Delete */}
                    <Box sx={{ p: 2, bgcolor: '#FFECEC', textAlign: 'center' }}>
                      <Controller
                        name={`permissions.${index}.canDelete`}
                        control={control}
                        render={({ field }) => (
                          <Checkbox
                            {...field}
                            checked={field.value}
                            onChange={(e) => {
                              handleParentChange(
                                index,
                                'canDelete',
                                e.target.checked,
                              );
                            }}
                          />
                        )}
                      />
                    </Box>
                  </Box>

                  {/* CHILD ROWS */}
                  {item.children?.map((child: any, childIndex: number) => (
                    <Box
                      key={`child-${childIndex}`}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 180px 180px 180px 180px',
                      }}
                    >
                      <Box sx={{ p: 2, pl: 4, bgcolor: '#FFF' }}>
                        <Typography fontWeight={500}>
                          {child.pageSection}
                        </Typography>
                        <Typography
                          fontWeight={300}
                          sx={{
                            fontFamily: 'DM Sans',
                            color: '#222222',
                            fontSize: '0.875rem',
                          }}
                        >
                          {child.tooltip}
                        </Typography>
                      </Box>

                      {/* Child Display */}
                      <Box
                        sx={{ p: 2, bgcolor: '#f7f7f7', textAlign: 'center' }}
                      >
                        <Controller
                          name={`permissions.${index}.children.${childIndex}.canDisplay`}
                          control={control}
                          render={({ field }) => (
                            <Checkbox
                              {...field}
                              disabled={edit?.editId ? true : false}
                              checked={field.value}
                              onChange={(e) => {
                                field.onChange(e);
                                handleChildChange(index, 'canManage');
                              }}
                            />
                          )}
                        />
                      </Box>

                      {/* Child Manage */}
                      <Box
                        sx={{ p: 2, bgcolor: '#E6F7FD', textAlign: 'center' }}
                      >
                        <Controller
                          name={`permissions.${index}.children.${childIndex}.canManage`}
                          control={control}
                          render={({ field }) => (
                            <Checkbox
                              {...field}
                              checked={field.value}
                              onChange={(e) => {
                                field.onChange(e);
                                handleChildChange(index, 'canManage');
                              }}
                            />
                          )}
                        />
                      </Box>

                      {/* Child View */}
                      <Box
                        sx={{ p: 2, bgcolor: '#ECFFF7', textAlign: 'center' }}
                      >
                        <Controller
                          name={`permissions.${index}.children.${childIndex}.canView`}
                          control={control}
                          render={({ field }) => (
                            <Checkbox
                              {...field}
                              checked={field.value}
                              onChange={(e) => {
                                field.onChange(e);
                                handleChildChange(index, 'canView');
                              }}
                            />
                          )}
                        />
                      </Box>

                      {/* Child Delete */}
                      <Box
                        sx={{ p: 2, bgcolor: '#FFECEC', textAlign: 'center' }}
                      >
                        <Controller
                          name={`permissions.${index}.children.${childIndex}.canDelete`}
                          control={control}
                          render={({ field }) => (
                            <Checkbox
                              {...field}
                              checked={field.value}
                              onChange={(e) => {
                                field.onChange(e);
                                handleChildChange(index, 'canDelete');
                              }}
                            />
                          )}
                        />
                      </Box>
                    </Box>
                  ))}

                  <Divider />
                </Box>
              ))}
            </div>
          </div>
        </form>
      )}
    </PrimaryOffCanvas>
  );
};

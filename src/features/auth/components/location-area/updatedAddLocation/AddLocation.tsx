import { zodResolver } from '@hookform/resolvers/zod';
import { Grid2 as Grid } from '@mui/material';
import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import DeleteTagIcons from '@/assets/DeleteTagIcons.svg';
import ColorPickerTextField from '@/components/ui/color-picker/colorpickertextfield';
import { parseGoogleAddress } from '@/components/ui/GoogleAddressAutocomplete';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import useAustralianStates from '@/hooks/useAustralianStates';
import { useLocationDataFetcher } from '@/hooks/useLocationDataFetcher';
import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';

import { useRefetchData } from '../../admin-components/admin-store';

import AddLocationField from './AddLocationField';
import ContactPersonField from './ContactPersonField';
import { InformationTooltipWithoutAsterisk } from './InformationTooltipIcon';
import LocationComplianceRequirementField from './LocationComplianceRequirementField';
import { AddLocationProps } from './type';
import { locationFormSchema, LocationFormValues } from './validationSchema';

const AddLocation = ({ openDrawer, setOpenDrawer }: AddLocationProps) => {
  const id = getUserAI();

  const { setRefetchData } = useRefetchData();
  const { fetchAndUpdateLocationData } = useLocationDataFetcher();
  const { states: stateOptions } = useAustralianStates();

  const [isLoading, setIsLoading] = useState(false);
  const [color, setColor] = useState('#FFF3E0');
  const [allvalue, setAllvalue] = useState<{ tag: string; color: string }[]>(
    [],
  );
  const [selectedQualification, setSelectedQualification] = useState<
    {
      reqQualification: string;
      id: any;
    }[]
  >([]);
  const [contactPersonOption, setContactPersonOption] = useState<any[]>([]);
  const [contactPersonData, setContactPersonData] = useState<
    Record<
      string,
      { firstName: string; lastName: string; email: string; phone: string }
    >
  >({});

  const handleRemove = (event: React.MouseEvent, index: number) => {
    event.preventDefault();
    const oldValues = [...allvalue];
    oldValues.splice(index, 1);
    setAllvalue(oldValues);
  };
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid },
    trigger,
    watch,
  } = useForm<LocationFormValues>({
    resolver: zodResolver(locationFormSchema),
    defaultValues: {
      tenantLocationId: '00000000-0000-0000-0000-000000000000',
      tenantId: id?.tenantId ? id.tenantId : null,
      status: 1,
      createdBy: id?.id.toString(),
      modifiedBy: null,
      locationName: '',
      addressLine1: '',
      addressLine2: '',
      lattitude: '',
      longitude: '',
      city: '',
      state: '',
      postalCode: undefined,
      tblUserId: '00000000-0000-0000-0000-000000000000',
      contactPersonFirstName: '',
      contactPersonLastName: '',
      contactPersonPhone: '',
      contactPersonEmail: '',
      industry: '',
      awardsApplicable: [],
      locationCapacity: undefined,
      dynamicQualifications: {},
      staffRatios: [
        { minAttendees: null, maxAttendees: null, requiredStaff: null },
      ],
    },
    mode: 'all',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'staffRatios',
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  const watchedContactPerson = watch('tblUserId');
  useEffect(() => {
    if (watchedContactPerson && contactPersonData[watchedContactPerson]) {
      handleContactPersonSelect(watchedContactPerson);
    }
  }, [watchedContactPerson, contactPersonData]);

  const formatQualifications = (formValues: LocationFormValues) => {
    return Object.entries(formValues.dynamicQualifications || {})
      .filter(([_, val]) => val !== undefined)
      .map(([id, value]) => `${id}>${value}`)
      .join(',');
  };

  const formatStaffRatios = (
    staffRatios: LocationFormValues['staffRatios'],
  ) => {
    return staffRatios
      .filter(
        (ratio) =>
          ratio.minAttendees !== null &&
          ratio.maxAttendees !== null &&
          ratio.requiredStaff !== null,
      )
      .map(
        (ratio) =>
          `${ratio.minAttendees}-${ratio.maxAttendees}>${ratio.requiredStaff}`,
      )
      .join(',');
  };

  const formatAwards = (
    awardsApplicable: LocationFormValues['awardsApplicable'],
  ) => {
    return Array.isArray(awardsApplicable)
      ? awardsApplicable.join(',')
      : awardsApplicable || '';
  };

  const formatTags = () => {
    return allvalue.length > 0
      ? allvalue.map((value) => `${value?.tag}-${value?.color}`).join(',')
      : '';
  };

  const createFormData = (data: LocationFormValues) => {
    const dataQualification = control._formValues as LocationFormValues;
    return {
      tenantLocationId: data.tenantLocationId,
      tenantId: data.tenantId,
      status: data.status,
      createdBy: data.createdBy,
      modifiedBy: data.modifiedBy,
      locationName: data.locationName,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2,
      city: data.city,
      state: data.state,
      postalCode: data.postalCode,
      contactPersonFirstName: data.contactPersonFirstName,
      contactPersonLastName: data.contactPersonLastName,
      contactPersonEmail: data.contactPersonEmail,
      contactPersonPhone: data.contactPersonPhone,
      industry: data.industry,
      locationCapacity: data.locationCapacity || null,
      tblUserId: data.tblUserId
        ? data.tblUserId
        : '00000000-0000-0000-0000-000000000000',
      tagsWithColor: formatTags(),
      qualifications: formatQualifications(dataQualification),
      staffRatios: formatStaffRatios(data.staffRatios),
      awardsApplicable: formatAwards(data.awardsApplicable),
    };
  };

  const handleSubmitSuccess = async (response: any) => {
    if (response && response !== -1) {
      toast.success('Tenant location created successfully');
    }
    handleCloseDrawer();
    await fetchAndUpdateLocationData();
    setRefetchData();
  };

  const handleSubmitError = (err: any) => {
    console.error('Error saving location:', err);

    let errorMessage = 'Failed to create new location';

    if (err?.response?.data?.message) {
      errorMessage = err.response.data.message;
    } else if (err?.message) {
      errorMessage = err.message;
    } else if (typeof err === 'string') {
      errorMessage = err;
    } else if (err?.response?.data?.error) {
      errorMessage = err.response.data.error;
    }

    toast.error(errorMessage);
  };

  const onSubmit = async (data: LocationFormValues) => {
    if (!isValid) {
      toast.error('Please fix validation errors before submitting');
      return;
    }
    try {
      setIsLoading(true);
      const formData = createFormData(data);
      const response = await postData(
        'tenant',
        `/api/Tenant/V2/save-location`,
        formData,
      );
      await handleSubmitSuccess(response);
    } catch (err: any) {
      handleSubmitError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseDrawer = () => {
    setOpenDrawer((prev) => ({ ...prev, locationDrawer: false }));
    reset();
    setAllvalue([]);
    setSelectedQualification([]);
  };

  const renderActions = () => {
    return [
      {
        label: isLoading ? 'Creating...' : 'Add Location',
        onClick: handleSubmit(onSubmit),
        variant: 'primary' as const,
        type: 'submit' as const,
        disabled: isLoading,
      },
      {
        label: 'Cancel',
        variant: 'dark' as const,
        onClick: () => {
          handleCloseDrawer();
        },
        type: 'button' as const,
        disabled: isLoading,
      },
    ];
  };

  const handleGoogleAddress = async (
    parsed: ReturnType<typeof parseGoogleAddress>,
    lat: string,
    lng: string,
    place: any,
  ) => {
    const waitForStates = async () => {
      let tries = 0;
      while (
        (!Array.isArray(stateOptions) || stateOptions.length === 0) &&
        tries < 10
      ) {
        await new Promise((res) => setTimeout(res, 100));
        tries++;
      }
    };
    await waitForStates();
    populateFields(
      place.address_components,
      place.formatted_address,
      place.name,
    );
    setValue('lattitude', lat);
    setValue('longitude', lng);
  };

  const populateFields = (
    components: any[],
    formatted_address: string,
    businessName: string | null,
  ) => {
    const parsed = parseGoogleAddress(
      components,
      formatted_address,
      businessName || undefined,
    );
    setValue('addressLine1', parsed.addressLine1 || '');
    setValue('addressLine2', parsed.addressLine2 || '');
    setValue('city', parsed.city || '');

    let matchedState = '';

    const googleShort = parsed.googleStateShort?.toLowerCase() || '';
    const googleLong = parsed.googleStateLong?.toLowerCase() || '';

    if (Array.isArray(stateOptions) && stateOptions.length > 0) {
      let found = null;

      found = stateOptions.find(
        (opt) =>
          opt.value?.toLowerCase() === googleShort ||
          opt.label?.toLowerCase() === googleShort,
      );

      if (!found) {
        found = stateOptions.find(
          (opt) =>
            opt.value?.toLowerCase().startsWith(googleShort) ||
            opt.label?.toLowerCase().startsWith(googleShort),
        );
      }

      if (!found && googleLong) {
        found = stateOptions.find(
          (opt) =>
            opt.value?.toLowerCase().includes(googleLong) ||
            opt.label?.toLowerCase().includes(googleLong),
        );
      }

      if (!found) {
        found = stateOptions.find((opt) => {
          const stateAbbr = opt.value?.split(' ')[0]?.toLowerCase();
          return (
            stateAbbr &&
            (googleShort.includes(stateAbbr) || googleLong.includes(stateAbbr))
          );
        });
      }

      if (found) {
        matchedState = found.value;
        setValue('state', matchedState);
        trigger('state');
      } else {
        matchedState = stateOptions[0]?.value || '';
        setValue('state', matchedState);
        trigger('state');
      }
    } else {
      setValue(
        'state',
        parsed.googleStateShort || parsed.googleStateLong || '',
      );
    }
    setValue('postalCode', parsed.postalCode || '');

    trigger(['addressLine1', 'addressLine2', 'city', 'state', 'postalCode']);
  };

  const fetchUserData = async () => {
    try {
      const result = (await getData(
        'tenant',
        `api/tenant/V2/get-user-by-tenant-id?tenantId=${id?.tenantId}`,
      )) as {
        firstName: string;
        lastName: string;
        tblUserId: any;
        tblTenantId: any;
        email?: string;
        phone?: string;
        mobileNumber?: string;
        mobile?: string;
        emailAddress?: string;
        phoneNumber?: string;
        contactEmail?: string;
        contactPhone?: string;
        status?: any;
        password: any;
        modifiedDate: any;
        modifiedBy: any;
        createdBy?: any;
        loginType: any;
        loginToken: any;
        lastLogin: any;
        isDeleted: boolean;
        defaultRole: any;
        createdDate: any;
      }[];
      const contactPersonOption = result?.map((item: any) => ({
        label: `${item?.firstName} ${item.lastName}`,
        value: item?.tblUserId,
      }));
      setContactPersonOption(contactPersonOption);

      const userData: Record<
        string,
        { firstName: string; lastName: string; email: string; phone: string }
      > = {};
      result.forEach((user: any) => {
        userData[user.tblUserId] = {
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || user.emailAddress || user.contactEmail || '',
          phone:
            user.phone ||
            user.mobileNumber ||
            user.mobile ||
            user.phoneNumber ||
            user.contactPhone ||
            '',
        };
      });

      setContactPersonData(userData);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleContactPersonSelect = (selectedUserId: string) => {
    const userData = contactPersonData[selectedUserId];

    if (userData) {
      setValue('contactPersonFirstName', userData.firstName);
      setValue('contactPersonLastName', userData.lastName);
      setValue('contactPersonEmail', userData.email);
      setValue('contactPersonPhone', userData.phone);

      trigger([
        'contactPersonFirstName',
        'contactPersonLastName',
        'contactPersonEmail',
        'contactPersonPhone',
      ]);
    } else {
      console.log('No user data found for ID:', selectedUserId);
    }
  };

  console.log('errors1');

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <PrimaryOffCanvas
        title="Add Location"
        width="xl"
        side="right"
        open={openDrawer}
        onClose={handleCloseDrawer}
        leftActions={renderActions()}
      >
        <div className="form-container">
          <div className="inner-form-section">
            <AddLocationField
              errors={errors}
              control={control}
              stateOptions={stateOptions}
              handleGoogleAddress={handleGoogleAddress}
            />
            <div className="form-group">
              <InformationTooltipWithoutAsterisk
                title="Add Tag"
                labelName="Add Tag"
              />
              <ColorPickerTextField
                color={color}
                setColor={setColor}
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

                  if (
                    resolvedNewValues.length === 0 ||
                    resolvedNewValues.length <= allvalue.length
                  ) {
                    return;
                  }

                  const newTag =
                    resolvedNewValues[resolvedNewValues.length - 1];

                  if (!newTag?.tag?.trim()) {
                    return;
                  }

                  const isDuplicate = allvalue.some(
                    (item) =>
                      item.tag?.toLowerCase().trim() ===
                      newTag.tag?.toLowerCase().trim(),
                  );

                  if (isDuplicate) {
                    toast.error(
                      `"${newTag.tag}" tag already exists. Please choose a different tag.`,
                    );
                    return;
                  }

                  setAllvalue([...allvalue, newTag]);
                }}
                placeholder="Add Tag and Create New Tag"
                helperText={false}
              />
              <Grid container spacing={1}>
                {allvalue?.map((value: any, index: any) => (
                  <Grid key={index}>
                    <div
                      style={{
                        backgroundColor: value?.color,
                      }}
                      className="mx-1 mt-2 flex items-center  gap-2 rounded-3xl
                                    p-1 pl-4 "
                    >
                      {value?.tag}{' '}
                      <button
                        className="rounded-full bg-white p-1 py-1.5"
                        onClick={(event: any) => handleRemove(event, index)}
                      >
                        <img
                          className="size-4"
                          src={DeleteTagIcons}
                          alt="delete-icon"
                        />
                      </button>
                    </div>
                  </Grid>
                ))}
              </Grid>
            </div>
          </div>
          <div className="inner-form-section">
            <ContactPersonField
              errors={errors}
              control={control}
              contactPersonOption={contactPersonOption}
              onContactPersonSelect={handleContactPersonSelect}
            />
          </div>
          <div className="inner-form-section">
            <LocationComplianceRequirementField
              selectedQualification={selectedQualification}
              setSelectedQualification={setSelectedQualification}
              errors={errors}
              control={control}
              fields={fields}
              append={append}
              remove={remove}
              trigger={trigger}
            />
          </div>
        </div>
      </PrimaryOffCanvas>
    </form>
  );
};

export default AddLocation;

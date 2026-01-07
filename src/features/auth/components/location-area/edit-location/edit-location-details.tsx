/* eslint-disable import/order */
/* eslint-disable */
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CircularProgress,
  Grid,
  InputAdornment,
  TextField,
  Tooltip,
} from '@mui/material';
import React, { useEffect, useState, useCallback } from 'react';
import { Controller, useForm } from 'react-hook-form';

import 'react-toastify/dist/ReactToastify.css';

import { z } from 'zod';

import IconTooltip from '@/assets/IconTooltip.svg';
import postCodeIcon from '@/assets/postCodeIcon.svg';
import suburbIcon from '@/assets/suburbIcon.svg';
import userLogo from '@/assets/userLogo.svg';
import LocationIcon from '../../../../../assets/LocationIconNav.svg';

import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';

import { uerLocationDetails } from '../../staff-components/reuseablestores';
import { toast } from 'react-toastify';

import GoogleAddressAutocomplete, {
  parseGoogleAddress,
} from '@/components/ui/GoogleAddressAutocomplete';
import ControlledSearchableSelect from '@/components/ui/StateSelectWithSearch/ControlledSearchableSelect';
import { FieldLimits } from '@/constants/fieldLimits';
import { useAustralianStates } from '@/hooks/useAustralianStates';

import { editLocationFormSchema as baseEditLocationFormSchema } from '../updatedEditLocation/validationSchema';
import InformationTooltipIcon from '../updatedAddLocation/InformationTooltipIcon';
import ControllerTextField from '../updatedAddLocation/ControllerTextField';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import IconEmail from '../../../../../assets/IconEmail.svg';
import contactPersonPhoneIcon from '../../../../../assets/contactphoneIcon.svg';
import ContactName from './contactName';
import { useAddUser } from '../../api/add-user';
import { useRefetchData } from '../../admin-components/admin-store';
import AddIcon from '../../../../../assets/AddIcon.svg';
import classes from '../../tenant-components/TenantRegistrationMain.module.css';
interface EditLocationDetailsProps {
  submitRef: React.MutableRefObject<() => void>;
  setLoading: any;
  tabNavigationRef?: React.MutableRefObject<
    ((tabIndex: number) => void) | null
  >;
}

const renderTextField = (
  id: string,
  placeholder: string,
  endIcon: string,
  error: any,
  helperText: string | undefined,
  field: any,
  maxLength: number,
) => (
  <TextField
    {...field}
    id={id}
    placeholder={placeholder}
    type="text"
    color="info"
    size="small"
    autoComplete="off"
    error={!!error}
    helperText={helperText}
    onKeyDown={(e) => {
      if (['<', '>'].includes(e.key)) {
        e.preventDefault();
      }
    }}
    slotProps={{
      input: {
        endAdornment: (
          <InputAdornment position="end">
            <img alt="icon" src={endIcon} />
          </InputAdornment>
        ),
        inputProps: {
          maxLength,
        },
      },
    }}
  />
);

type EditLocationFormFields = z.infer<typeof baseEditLocationFormSchema>;

export const EditLocationDetails: React.FC<EditLocationDetailsProps> =
  React.memo(({ submitRef, setLoading, tabNavigationRef }) => {
    const id = getUserAI();
    const { locationDetails, changeValueLocation } = uerLocationDetails();
    const [country] = useState<'au'>('au');
    const [contactPersonOption, setContactPersonOption] = useState<
      { label: string; value: any }[]
    >([]);
    const { states: stateOptions } = useAustralianStates();

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedQualification, setSelectedQualification] = useState<
      {
        label: string;
        value: string | null;
      }[]
    >([]);

    const [fullUserData, setFullUserData] = useState<any[]>([]);
    const [isAddingContactPerson, setIsAddingContactPerson] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const filteredSelectedQualification = React.useMemo(
      () =>
        selectedQualification.filter((item) => item.value !== null) as {
          label: string;
          value: string;
        }[],
      [selectedQualification],
    );

    const {
      control,
      setValue,
      handleSubmit,
      formState: { errors },
      reset,
      getValues,
      trigger,
    } = useForm<EditLocationFormFields>({
      resolver: zodResolver(baseEditLocationFormSchema),
      defaultValues: {
        tenantLocationId:
          locationDetails?.tenantLocationId ||
          '00000000-0000-0000-0000-000000000000',
        tenantId: id?.tenantId
          ? id.tenantId
          : '00000000-0000-0000-0000-000000000000',
        lattitude: '',
        longitude: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        country: '',
        postalCode: undefined,
        locationCapacity: undefined,
        status: 1,
        createdBy:
          locationDetails?.createdBy || '00000000-0000-0000-0000-000000000000',
        modifiedBy:
          locationDetails?.modifiedBy || '00000000-0000-0000-0000-000000000000',
        locationName: '',
        industry: '',
        contactPersonFirstName: '',
        contactPersonEmail: '',
        contactPersonPhone: '+61',
        contactPersonLastName: '',
      },
      mode: 'all',
    });

    const handleGoogleAddress = async (
      parsed: ReturnType<typeof parseGoogleAddress>,
      lat: string,
      lng: string,
      place: any,
    ) => {
      try {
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
          place.name, // businessName
        );
        setValue('lattitude', lat);
        setValue('longitude', lng);
      } catch (error) {
        console.error('[ERROR] Google address handler failed:', error);
      }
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
      if (Array.isArray(stateOptions) && stateOptions.length > 0) {
        let found = stateOptions.find((opt) =>
          opt.value?.toLowerCase().startsWith(googleShort),
        );
        if (!found) {
          found = stateOptions.find((opt) =>
            opt.label?.toLowerCase().startsWith(googleShort),
          );
        }
        matchedState = found
          ? found.value
          : parsed.googleStateShort || parsed.googleStateLong;
        if (!matchedState && stateOptions.length > 0) {
          matchedState = stateOptions[0].value;
        }
        setValue('state', matchedState ? String(matchedState) : '');
      } else {
        setValue(
          'state',
          parsed.googleStateShort || parsed.googleStateLong || '',
        );
      }
      setValue('postalCode', parsed.postalCode || '');

      trigger(['addressLine1', 'addressLine2', 'city', 'state', 'postalCode']);
    };

    useEffect(() => {
      if (locationDetails) {
        reset({
          ...locationDetails,
          shortCode: locationDetails.shortCode ?? '',
        });
      }
    }, [locationDetails]);

    useEffect(() => {
      const storedId = localStorage.getItem('selectedLocationId');
      if (locationDetails?.tenantLocationId || storedId) {
        fetchLocationData(
          locationDetails?.tenantLocationId
            ? locationDetails.tenantLocationId
            : storedId,
        );
      }
    }, [locationDetails?.tenantLocationId]);

    useEffect(() => {
      fetchUserData();
    }, []);

    useEffect(() => {
      if (
        !isAddingContactPerson &&
        locationDetails?.contactPersonFirstName &&
        locationDetails?.contactPersonLastName &&
        contactPersonOption.length > 0
      ) {
        populateContactPersonFromLocationDetails();
      }
    }, [locationDetails, contactPersonOption]);

    const fetchAndPopulateContactPersonData = useCallback(
      async (userId: string) => {
        try {
          const userData = fullUserData.find(
            (user) => user.tblUserId === userId,
          );

          if (userData) {
            const firstName = userData.firstName || '';
            const lastName = userData.lastName || '';
            const email =
              userData.email ||
              userData.emailAddress ||
              userData.contactEmail ||
              '';
            const phone =
              userData.phone ||
              userData.mobileNumber ||
              userData.mobile ||
              userData.phoneNumber ||
              userData.contactPhone ||
              '';

            setValue('contactPersonFirstName', firstName);
            setValue('contactPersonLastName', lastName);
            setValue('contactPersonEmail', email);
            setValue('contactPersonPhone', phone);

            setTimeout(() => {
              trigger([
                'contactPersonFirstName',
                'contactPersonLastName',
                'contactPersonEmail',
                'contactPersonPhone',
              ]);
            }, 100);
          }
        } catch (error) {
          console.error('Error populating contact person data:', error);
        }
      },
      [fullUserData, setValue, trigger],
    );

    useEffect(() => {
      if (
        selectedQualification.length === 0 ||
        !selectedQualification[0]?.value
      ) {
        setValue('contactPersonFirstName', '');
        setValue('contactPersonLastName', '');
        setValue('contactPersonEmail', '');
        setValue('contactPersonPhone', '+61');
      } else if (selectedQualification[0]?.value) {
        const selectedContactId = selectedQualification[0].value;
        const selectedContact = contactPersonOption.find(
          (option) => option.value === selectedContactId,
        );

        if (selectedContact) {
          fetchAndPopulateContactPersonData(selectedContactId);
        }
      }
    }, [
      locationDetails,
      selectedQualification,
      setValue,
      fetchAndPopulateContactPersonData,
      contactPersonOption,
    ]);

    const populateContactPersonFromLocationDetails = () => {
      if (
        locationDetails?.contactPersonFirstName &&
        locationDetails?.contactPersonLastName
      ) {
        const fullName = `${locationDetails.contactPersonFirstName} ${locationDetails.contactPersonLastName}`;

        const matchingContact = contactPersonOption.find(
          (option: any) =>
            option.label.toLowerCase() === fullName.toLowerCase(),
        );

        if (matchingContact) {
          setSelectedQualification([
            {
              label: matchingContact.label,
              value: matchingContact.value,
            },
          ]);

          fetchAndPopulateContactPersonData(matchingContact.value);
        } else {
          setSelectedQualification([
            {
              label: fullName,
              value: null,
            },
          ]);

          setValue(
            'contactPersonFirstName',
            locationDetails.contactPersonFirstName || '',
          );
          setValue(
            'contactPersonLastName',
            locationDetails.contactPersonLastName || '',
          );
          setValue(
            'contactPersonEmail',
            locationDetails.contactPersonEmail || '',
          );
          setValue(
            'contactPersonPhone',
            locationDetails.contactPersonPhone || '',
          );
        }
      }
      setIsLoading(false);
    };

    const fetchLocationData = async (locationId: string) => {
      try {
        const result = await getData(
          'tenant',
          `/api/Tenant/V2/get-location-id?TenantLocationId=${locationId}`,
        );

        const matched = Array.isArray(result)
          ? result.find((r) => String(r.tenantLocationId) === locationId)
          : result;
        if (matched) changeValueLocation(matched);
      } catch {}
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

        setFullUserData(result);

        const newContactPersonOption = result.map((item: any) => ({
          label: `${item.firstName} ${item.lastName}`,
          value: item.tblUserId,
        }));
        setContactPersonOption(newContactPersonOption);

        // Return the updated options for immediate use
        return newContactPersonOption;
      } catch (error) {
        console.error('Error fetching user data:', error);
        return [];
      }
    };

    const onSubmit = async (data: EditLocationFormFields) => {
      try {
        setLoading(true);

        changeValueLocation({
          ...locationDetails,
          ...data,
        });

        const formateData = {
          ...data,
          awardsApplicable: locationDetails.awardsApplicable,
          staffRatios: locationDetails.staffRatios,
          qualifications: locationDetails.qualifications,
          locationCapacity: locationDetails.locationCapacity,
          tblUserId:
            locationDetails.userId || '00000000-0000-0000-0000-000000000000',
        };

        await postData('tenant', '/api/Tenant/V2/save-location', formateData);
        toast.success('Location details updated successfully');

        setTimeout(() => {
          if (tabNavigationRef?.current) {
            tabNavigationRef.current(1);
          }
        }, 1000);
      } catch (error) {
        handleSubmitError(error);
      } finally {
        setLoading(false);
      }
    };

    const handleSubmitError = (err: any) => {
      let errorMessage = 'Error editing location details. Please try again.';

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

    useEffect(() => {
      submitRef.current = handleSubmit(onSubmit);
    }, [submitRef, handleSubmit, onSubmit]);

    const { setRefetchData } = useRefetchData();

    const addUser = useAddUser({
      mutationConfig: {
        onSuccess: async (data) => {
          try {
            if (data === -1) {
              toast.error('Email already exists!');
              return;
            }
            toast.success('User Added Successfully!');
            setRefetchData();

            const firstName = getValues('contactPersonFirstName');
            const lastName = getValues('contactPersonLastName');
            const email = getValues('contactPersonEmail');
            const phone = getValues('contactPersonPhone');

            setValue('contactPersonFirstName', '');
            setValue('contactPersonLastName', '');
            setValue('contactPersonEmail', '');
            setValue('contactPersonPhone', '+61');
            setSelectedQualification([]);

            const updatedContactPersonOptions = await fetchUserData();

            const newUserOption = updatedContactPersonOptions.find(
              (option) =>
                option.label.toLowerCase() ===
                `${firstName} ${lastName}`.toLowerCase(),
            );

            if (newUserOption) {
              setSelectedQualification([
                {
                  label: newUserOption.label,
                  value: newUserOption.value,
                },
              ]);

              setValue('contactPersonFirstName', firstName);
              setValue('contactPersonLastName', lastName);
              setValue('contactPersonEmail', email);
              setValue('contactPersonPhone', phone);
            }
          } catch (error) {
            console.error('Error in onSuccess:', error);
            toast.error(
              'User added but failed to update the form. Please refresh the page.',
            );
          } finally {
            setLoading(false);
          }
        },
        onError: (error: any) => {
          console.error('Add user error:', error);

          if (error?.response?.data?.message) {
            toast.error(error.response.data.message);
          } else if (error?.response?.data?.error) {
            toast.error(error.response.data.error);
          } else if (error?.message) {
            toast.error(error.message);
          } else if (typeof error === 'string') {
            toast.error(error);
          } else {
            toast.error('Failed to add user. Please try again.');
          }

          setLoading(false);
        },
      },
    });

    const handleAddUser = async () => {
      try {
        const isValid = await trigger([
          'contactPersonFirstName',
          'contactPersonLastName',
          'contactPersonEmail',
          'contactPersonPhone',
        ]);

        const hasContactPersonErrors = !!(
          errors.contactPersonFirstName ||
          errors.contactPersonLastName ||
          errors.contactPersonEmail ||
          errors.contactPersonPhone
        );

        if (!isValid || hasContactPersonErrors) {
          toast.error(
            'Please fill in all required contact person fields correctly.',
          );
          return;
        }

        const firstName = getValues('contactPersonFirstName');
        const lastName = getValues('contactPersonLastName');
        const email = getValues('contactPersonEmail');
        const phone = getValues('contactPersonPhone');

        if (
          !firstName?.trim() ||
          !lastName?.trim() ||
          !email?.trim() ||
          !phone?.trim()
        ) {
          toast.error('Please fill in all contact person fields.');
          return;
        }

        setLoading(true);
        setIsAddingContactPerson(true);
        const newContact = {
          label: `${firstName} ${lastName}`,
          value: Date.now().toString(),
        };
        setContactPersonOption([...contactPersonOption, newContact]);
        setSelectedQualification([newContact]);
        setTimeout(() => setIsAddingContactPerson(false), 500);
      } catch (error) {
        console.error('Error in handleAddUser:', error);
        toast.error('An unexpected error occurred. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    const handleChipDelete = (value: string | null, e: React.MouseEvent) => {
      e.stopPropagation();
      setSelectedQualification([]);
      changeValueLocation({
        ...locationDetails,
        userId: '',
        contactPersonFirstName: '',
        contactPersonLastName: '',
        contactPersonEmail: '',
        contactPersonPhone: '',
      });
    };
    return (
      <div className="form-container has-sticky-btn">
        <Grid container spacing={3}>
          <Grid item xs={12} md={12} lg={12} xl={12}>
            {isLoading ? (
              <CircularProgress className={classes.circularProgress} />
            ) : (
              <>
                <div className="inner-form-section">
                  <h5 className="inner-form-title">Location information</h5>
                  <Grid container spacing={{ xs: 1, sm: 2, md: 3 }} mt={2}>
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                      <div className="form-group">
                        <label htmlFor="locationName" className="form-label">
                          Location Name<span style={{ color: 'red' }}>*</span>
                          <Tooltip title="Enter Location Name" arrow>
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
                        <Controller
                          name="locationName"
                          control={control}
                          render={({ field }) =>
                            renderTextField(
                              'locationName',
                              'Enter Location Name',
                              suburbIcon,
                              errors.locationName,
                              errors.locationName?.message,
                              field,
                              FieldLimits.locationName,
                            )
                          }
                        />
                      </div>
                    </Grid>
                  </Grid>
                </div>
                <div className="form-group">
                  <label htmlFor="searchAddress" className="form-label">
                    Search your Business Address
                  </label>
                  <GoogleAddressAutocomplete
                    apiKey="AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU"
                    country={country}
                    onAddressParsed={handleGoogleAddress}
                    placeholder="Search Address"
                  />
                </div>
                <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="addressLine1" className="form-label">
                        Address Line 1
                        <span style={{ color: 'red', marginLeft: '5px' }}>
                          *
                        </span>
                      </label>
                      <Controller
                        name="addressLine1"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            id="addressLine1"
                            placeholder="Enter Address Line 1"
                            type="text"
                            color="info"
                            size="small"
                            onKeyDown={(e) => {
                              if (['<', '>'].includes(e.key)) {
                                e.preventDefault();
                              }
                            }}
                            error={!!errors.addressLine1}
                            helperText={errors.addressLine1?.message}
                            slotProps={{
                              input: {
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <img alt="micro" src={LocationIcon} />
                                  </InputAdornment>
                                ),
                                inputProps: {
                                  maxLength: FieldLimits.addressLine1,
                                },
                              },
                            }}
                          />
                        )}
                      />
                    </div>
                  </Grid>
                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="addressLine2" className="form-label">
                        Address Line 2
                      </label>
                      <Controller
                        name="addressLine2"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            id="addressLine2"
                            type="text"
                            color="info"
                            autoComplete="off"
                            placeholder="Enter Address Line 2"
                            size="small"
                            onKeyDown={(e) => {
                              if (['<', '>'].includes(e.key)) {
                                e.preventDefault();
                              }
                            }}
                            error={!!errors.addressLine2}
                            helperText={errors.addressLine2?.message}
                            slotProps={{
                              input: {
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <img alt="micro" src={LocationIcon} />
                                  </InputAdornment>
                                ),
                                autoComplete: 'new-password',
                                inputProps: {
                                  maxLength: FieldLimits.addressLine2,
                                },
                              },
                            }}
                          />
                        )}
                      />
                    </div>
                  </Grid>
                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="city" className="form-label">
                        Suburb
                        <span style={{ color: 'red', marginLeft: '5px' }}>
                          *
                        </span>
                      </label>
                      <Controller
                        name="city"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            id="city"
                            type="text"
                            color="info"
                            autoComplete="off"
                            placeholder="Enter Suburb"
                            size="small"
                            onKeyDown={(e) => {
                              if (['<', '>'].includes(e.key)) {
                                e.preventDefault();
                              }
                            }}
                            error={!!errors.city}
                            helperText={errors.city?.message}
                            slotProps={{
                              input: {
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <img alt="micro" src={suburbIcon} />
                                  </InputAdornment>
                                ),
                                inputProps: {
                                  maxLength: FieldLimits.suburb,
                                },
                              },
                            }}
                          />
                        )}
                      />
                    </div>
                  </Grid>
                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="state" className="form-label">
                        State
                        <span style={{ color: 'red', marginLeft: '5px' }}>
                          *
                        </span>
                      </label>

                      <ControlledSearchableSelect
                        name="state"
                        control={control}
                        options={stateOptions}
                        placeholder="Select State"
                        error={!!errors?.state}
                        helperText={errors?.state?.message}
                      />

                      {errors.state && (
                        <p className="MuiFormHelperText-root Mui-error">
                          {errors.state.message}
                        </p>
                      )}
                    </div>
                  </Grid>
                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="postalCode" className="form-label">
                        Postcode
                        <span style={{ color: 'red', marginLeft: '5px' }}>
                          *
                        </span>
                      </label>
                      <Controller
                        name="postalCode"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            id="postalCode"
                            type="number"
                            color="info"
                            autoComplete="off"
                            placeholder="Enter postcode"
                            size="small"
                            error={!!errors.postalCode}
                            helperText={errors.postalCode?.message}
                            onInput={(
                              e: React.ChangeEvent<HTMLInputElement>,
                            ) => {
                              const value = e.target.value;
                              if (value === '') {
                                e.target.value = '';
                              } else {
                                e.target.value = Math.max(0, parseInt(value))
                                  .toString()
                                  .slice(0, 4);
                              }
                            }}
                            slotProps={{
                              input: {
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <img alt="code" src={postCodeIcon} />
                                  </InputAdornment>
                                ),
                              },
                            }}
                          />
                        )}
                      />
                    </div>
                  </Grid>
                </Grid>

                <div className="inner-form-section">
                  <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                      <h5 className="inner-form-title">
                        Contact Person{' '}
                        <InformationTooltipIcon title="Contact Person" />
                      </h5>
                      <div className="form-group">
                        <ContactName
                          anchorEl={anchorEl}
                          setAnchorEl={setAnchorEl}
                          selectedQualification={filteredSelectedQualification}
                          setSelectedQualification={setSelectedQualification}
                          options={contactPersonOption}
                          title="Add Contact Person"
                          handleChipDelete={handleChipDelete}
                        />
                      </div>
                    </Grid>
                    {(selectedQualification.length === 0 ||
                      !selectedQualification[0]?.value ||
                      !!(
                        errors.contactPersonFirstName ||
                        errors.contactPersonLastName ||
                        errors.contactPersonEmail ||
                        errors.contactPersonPhone
                      )) && (
                      <>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          <div className="form-group">
                            <InformationTooltipIcon
                              title="First Name"
                              labelName="First Name"
                            />
                            <ControllerTextField
                              name="contactPersonFirstName"
                              type="text"
                              color="info"
                              size="small"
                              control={control as any}
                              errors={errors as any}
                              placeholder="Enter First Name"
                              maxLength={100}
                              icon={userLogo}
                            />
                          </div>
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          <div className="form-group">
                            <InformationTooltipIcon
                              title="Last Name"
                              labelName="Last Name"
                            />
                            <ControllerTextField
                              name="contactPersonLastName"
                              type="text"
                              color="info"
                              size="small"
                              control={control as any}
                              errors={errors as any}
                              placeholder="Enter Last Name"
                              maxLength={FieldLimits.lastName}
                              icon={userLogo}
                            />
                          </div>
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          <div className="form-group">
                            <InformationTooltipIcon
                              title="Mobile Number"
                              labelName="Mobile Number"
                            />
                            <Controller
                              name="contactPersonPhone"
                              control={control}
                              defaultValue=""
                              render={({ field }) => {
                                const errorMessage =
                                  errors.contactPersonPhone?.message ?? null;
                                return (
                                  <PhoneInputField
                                    {...field}
                    value={field?.value ?? null}
                                    onChange={(e) =>
                                      field.onChange(e.target.value)
                                    }
                                    error={errorMessage}
                                    placeholder="04XX XXX XXX"
                                    icon={contactPersonPhoneIcon}
                                  />
                                );
                              }}
                            />
                          </div>
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          <div className="form-group">
                            <InformationTooltipIcon
                              title="Email Address"
                              labelName="Email Address"
                            />
                            <ControllerTextField
                              name="contactPersonEmail"
                              type="email"
                              color="info"
                              size="small"
                              control={control as any}
                              errors={errors as any}
                              placeholder="Enter Email Address"
                              maxLength={FieldLimits.email}
                              icon={IconEmail}
                            />
                          </div>
                        </Grid>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                          <div
                            className="form-group"
                            style={{ marginTop: 0, paddingTop: 0 }}
                          >
                            <button
                              className="btn-add-field"
                              onClick={handleAddUser}
                              disabled={addUser.isPending}
                            >
                              <img src={AddIcon} alt="add"></img>
                              <span>{'Add Contact Person'}</span>
                            </button>
                          </div>
                        </Grid>
                      </>
                    )}
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                      <div
                        className="form-group"
                        style={{ marginTop: 0, paddingTop: 0 }}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            className="btn btn-primary btn-medium whitespace-nowrap"
                            onClick={() => {
                              if (submitRef.current) {
                                submitRef.current();
                              }
                            }}
                          >
                            Save & Update
                          </button>
                        </div>
                      </div>
                    </Grid>
                  </Grid>
                </div>
              </>
            )}
          </Grid>
        </Grid>
      </div>
    );
  });

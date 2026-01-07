import { zodResolver } from '@hookform/resolvers/zod';
import { Grid2 } from '@mui/material';
import React, { useState, useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';

import { uerLocationDetails } from '../../staff-components/reuseablestores';
import LocationComplianceRequirementField from '../updatedAddLocation/LocationComplianceRequirementField';
import {
  locationFormSchema,
  LocationFormValues,
} from '../updatedAddLocation/validationSchema';

interface EditLocationDetailsProps {
  submitRef: React.MutableRefObject<() => void>;
  setLoading: any;
  tabNavigationRef?: React.MutableRefObject<
    ((tabIndex: number) => void) | null
  >;
}

interface Qualification {
  reqQualification: string;
  id: number;
}

const qualifications = [
  { reqQualification: 'Bachelor of Science (B.Sc.)', id: 1 },
  { reqQualification: 'Master of Science (M.Sc.)', id: 2 },
  { reqQualification: 'Doctor of Philosophy (Ph.D.)', id: 3 },
  { reqQualification: 'Bachelor of Arts (B.A.)', id: 4 },
  { reqQualification: 'Master of Business Administration (MBA)', id: 5 },
  { reqQualification: 'Certified Public Accountant (CPA)', id: 6 },
  { reqQualification: 'Project Management Professional (PMP)', id: 7 },
  {
    reqQualification:
      'Certified Information Systems Security Professional (CISSP)',
    id: 8,
  },
  { reqQualification: 'Registered Nurse (RN)', id: 9 },
  { reqQualification: 'Certified Financial Planner (CFP)', id: 10 },
  { reqQualification: 'Law Degree (JD)', id: 11 },
];

const LocationComplianceTab = ({
  setLoading,
  submitRef,
  tabNavigationRef,
}: EditLocationDetailsProps) => {
  const [selectedQualification, setSelectedQualification] = useState<
    Qualification[]
  >([]);
  const [availableQualifications] = useState<Qualification[]>(qualifications);
  const { locationDetails, changeValueLocation } = uerLocationDetails();
  const id = getUserAI();

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors, isValid },
    trigger,
    reset,
    watch,
  } = useForm<LocationFormValues>({
    resolver: zodResolver(locationFormSchema),
    mode: 'all',
    defaultValues: {
      tenantLocationId: '00000000-0000-0000-0000-000000000000',
      tenantId: id?.tenantId
        ? id.tenantId
        : '00000000-0000-0000-0000-000000000000',
      status: 1,
      createdBy: id?.id ? id.id : '00000000-0000-0000-0000-000000000000',
      modifiedBy: '00000000-0000-0000-0000-000000000000',
      locationName: '',
      addressLine1: '',
      addressLine2: '',
      lattitude: '',
      longitude: '',
      city: '',
      state: '',
      postalCode: undefined,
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
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'staffRatios',
  });

  useEffect(() => {
    const subscription = watch((value, { name, type }) => {
      if (name?.includes('staffRatios')) {
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, errors]);

  useEffect(() => {
    if (locationDetails && availableQualifications.length > 0) {
      const parsedQualifications: Record<string, number> = {};
      const parsedSelectedQualifications: Qualification[] = [];

      if (locationDetails.qualifications) {
        const qualificationPairs = locationDetails.qualifications.split(',');

        qualificationPairs.forEach((pair: string) => {
          if (pair.includes('>')) {
            const [idStr, valueStr] = pair.split('>');
            const id = parseInt(idStr);
            const value = parseInt(valueStr);

            if (!isNaN(id) && !isNaN(value)) {
              parsedQualifications[id.toString()] = value;

              const foundQualification = availableQualifications.find(
                (q) => q.id === id,
              );
              if (foundQualification) {
                parsedSelectedQualifications.push(foundQualification);
              } else {
                parsedSelectedQualifications.push({
                  id: id,
                  reqQualification: `Qualification ${id}`,
                });
              }
            }
          }
        });

        setSelectedQualification(parsedSelectedQualifications);
      }

      let parsedStaffRatios = [
        { minAttendees: null, maxAttendees: null, requiredStaff: null },
      ];

      if (
        locationDetails.staffRatios &&
        typeof locationDetails.staffRatios === 'string'
      ) {
        const ratioEntries = locationDetails.staffRatios.split(',');
        parsedStaffRatios = ratioEntries
          .map((entry: string) => {
            if (entry.includes('>')) {
              const [attendeesRange, requiredStaffStr] = entry.split('>');
              const requiredStaff = parseInt(requiredStaffStr);

              if (attendeesRange.includes('-')) {
                const [minAttendeesStr, maxAttendeesStr] =
                  attendeesRange.split('-');
                const minAttendees = parseInt(minAttendeesStr);
                const maxAttendees = parseInt(maxAttendeesStr);

                return {
                  minAttendees: Number.isNaN(minAttendees)
                    ? null
                    : minAttendees,
                  maxAttendees: Number.isNaN(maxAttendees)
                    ? null
                    : maxAttendees,
                  requiredStaff: Number.isNaN(requiredStaff)
                    ? null
                    : requiredStaff,
                };
              }
            }
            return {
              minAttendees: null,
              maxAttendees: null,
              requiredStaff: null,
            };
          })
          .filter(
            (ratio: {
              minAttendees: number | null;
              maxAttendees: number | null;
              requiredStaff: number | null;
            }) =>
              ratio.minAttendees !== null ||
              ratio.maxAttendees !== null ||
              ratio.requiredStaff !== null,
          );

        if (parsedStaffRatios.length === 0) {
          parsedStaffRatios = [
            { minAttendees: null, maxAttendees: null, requiredStaff: null },
          ];
        }
      }

      let parsedAwards: string[] = [];
      if (
        locationDetails.awardsApplicable &&
        typeof locationDetails.awardsApplicable === 'string'
      ) {
        parsedAwards = locationDetails.awardsApplicable
          .split(',')
          .filter((award: string) => award.trim() !== '');
      } else if (Array.isArray(locationDetails.awardsApplicable)) {
        parsedAwards = locationDetails.awardsApplicable;
      }

      reset({
        ...locationDetails,
        industryAward: locationDetails.industryAward || '',
        dynamicQualifications: parsedQualifications,
        staffRatios: parsedStaffRatios,
        awardsApplicable: parsedAwards,
      });
    }
  }, [locationDetails, reset, availableQualifications]);

  useEffect(() => {
    const storedId = localStorage.getItem('selectedLocationId');
    if (storedId) {
      fetchLocationData(storedId);
    }
  }, []);

  useEffect(() => {
    submitRef.current = () => {
      handleSubmit(onSubmit)();
    };
  }, [handleSubmit]);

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
  const onSubmit = async (data: LocationFormValues) => {
    const isFormValid = await trigger();
    if (!isFormValid) {
      toast.error('Please fix validation errors before submitting');
      return;
    }

    if (setLoading.loading) {
      return;
    }

    try {
      setLoading(true);
      const staffRatiosFormatted = data.staffRatios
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
      const dataQualification = control._formValues as LocationFormValues;
      const reqQualification = Object.entries(
        dataQualification.dynamicQualifications || {},
      )
        .filter(([_, val]) => val !== undefined)
        .map(([id, value]) => `${id}>${value}`)
        .join(',');
      const awardsFormatted = Array.isArray(data.awardsApplicable)
        ? data.awardsApplicable.join(',')
        : data.awardsApplicable || '';

      const { dynamicQualifications, ...dataWithoutDynamicQualifications } =
        data;

      const formateData = {
        ...dataWithoutDynamicQualifications,
        qualifications: reqQualification,
        staffRatios: staffRatiosFormatted,
        awardsApplicable: awardsFormatted,
      };

      const newFormData = {
        ...formateData,
        tblUserId: locationDetails.userId,
      };

      console.log('Submitting with formatted data:', newFormData);
      const response = await postData(
        'tenant',
        '/api/Tenant/V2/save-location',
        newFormData,
      );

      changeValueLocation({
        ...locationDetails,
        ...formateData,
      });

      await handleSubmitSuccess(response);
    } catch (err: any) {
      handleSubmitError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitSuccess = async (response: any) => {
    if (response && response !== -1) {
      toast.success('Location compliance updated successfully');
    }
    setTimeout(() => {
      if (tabNavigationRef?.current) {
        tabNavigationRef.current(2);
      }
    }, 1000);
  };

  const handleSubmitError = (err: any) => {
    console.error('Error updating compliance:', err);
    let errorMessage = 'Failed to update location compliance';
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
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="inner-form-section">
        <LocationComplianceRequirementField
          control={control}
          errors={errors}
          fields={fields}
          append={append}
          remove={remove}
          selectedQualification={selectedQualification}
          setSelectedQualification={setSelectedQualification}
        />
        <Grid2 container spacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid2 size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group" style={{ marginTop: 0, paddingTop: 0 }}>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="btn btn-primary btn-medium whitespace-nowrap"
                  onClick={(e) => {
                    e.preventDefault();
                    if (submitRef.current) {
                      submitRef.current();
                    }
                  }}
                >
                  Save & Update
                </button>
              </div>
            </div>
          </Grid2>
        </Grid2>
      </div>
    </form>
  );
};

export default LocationComplianceTab;

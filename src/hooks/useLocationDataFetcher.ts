import { useCallback, useState } from 'react';

import { useLocationData } from '@/features/auth/components/admin-components/admin-store';
import { Qualification } from '@/features/auth/components/location-area/updatedAddLocation/type';
import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';

import { StaffOption, Area, Location, Staff, StaffResponse } from './type';

const fallbackQualifications: Qualification[] = [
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

// constants for repeated values
const DEFAULT_SORT = 'CreatedDate';
const DEFAULT_ORDER = 'asc';
const DEFAULT_PAGE_SIZE = 200;
const NO_TENANT_ERROR = 'No tenantId found';

function isAxiosError(
  err: unknown,
): err is { response?: { status?: number }; status?: number } {
  return (
    typeof err === 'object' &&
    err !== null &&
    ('response' in err || 'status' in err)
  );
}

export const useLocationDataFetcher = () => {
  const id = getUserAI();
  const {
    setLocationData,
    setAllData,
    setIsLoading: setLocationLoading,
  } = useLocationData();

  const [allLocation, setAllLocation] = useState<Location[]>([]);
  const [allArea, setAllArea] = useState<Area[]>([]);
  const [availableQualifications, setAvailableQualifications] = useState<
    Qualification[]
  >(fallbackQualifications);
  const [allStaffOptions, setAllStaffOptions] = useState<StaffOption[]>([]);

  const processTagColors = (addTagAndColors: string) =>
    addTagAndColors.split(',').map((value: string) => ({
      color: value.split('-')[1],
      tag: [value.split('-')[0]],
    }));

  const findStaffByPermissionId = (
    permissionId: string,
    allStaffOptions: StaffOption[],
  ) => {
    const matchingStaff = allStaffOptions.find(
      (staff: StaffOption) =>
        staff.value === parseInt(permissionId) ||
        staff.value.toString() === permissionId,
    );
    return matchingStaff ? matchingStaff.label : `Staff ${permissionId}`;
  };

  const processManagerNames = (
    permission: string,
    allStaffOptions: StaffOption[],
  ) => {
    if (!permission) return [];
    return permission
      .split(',')
      .map((id: string) => id.trim())
      .filter(Boolean)
      .map((permissionId: string) =>
        findStaffByPermissionId(permissionId, allStaffOptions),
      )
      .filter(Boolean);
  };

  const processQualificationPair = (pair: string) => {
    if (!pair.includes('>')) return null;

    const [idStr, valueStr] = pair.split('>');
    const id = parseInt(idStr);
    const qualificationValue = parseInt(valueStr);

    if (isNaN(id) || isNaN(qualificationValue)) return null;

    const foundQualification = availableQualifications.find((q) => q.id === id);
    const qualification = foundQualification || {
      id,
      reqQualification: `Qualification ${id}`,
    };

    return {
      id: id.toString(),
      value: qualificationValue,
      qualification: { ...qualification, value: qualificationValue },
    };
  };

  const processQualifications = (reqQualification: string) => {
    const processedQualifications: { [key: string]: number } = {};
    const selectedQualifications: Qualification[] = [];

    if (!reqQualification) {
      return { processedQualifications, selectedQualifications };
    }

    reqQualification
      .split(',')
      .map(processQualificationPair)
      .filter(Boolean)
      .forEach((processed) => {
        if (processed) {
          processedQualifications[processed.id] = processed.value;
          selectedQualifications.push(processed.qualification);
        }
      });

    return { processedQualifications, selectedQualifications };
  };

  const processAreaData = (value: Area, allStaffOptions: StaffOption[]) => {
    const addTagAndColors = processTagColors(value.addTagAndColors);
    const managerNames = processManagerNames(value.permission, allStaffOptions);
    const { processedQualifications, selectedQualifications } =
      processQualifications(value.reqQualification);

    return {
      ...value,
      addTagAndColors,
      managerNames,
      processedQualifications,
      selectedQualifications,
      originalReqQualification: value.reqQualification,
    };
  };

  const fetchLocationData = async (tenantId: any): Promise<Location[]> => {
    const response = await getData<Location[]>(
      'tenant',
      `/api/Tenant/get-location?TenantID=${tenantId}`,
    );
    return response || [];
  };

  const fetchAreaData = async (tenantId: any): Promise<Area[]> => {
    try {
      const response = await getData<Area[]>(
        'tenant',
        `/api/Tenant/V2/get-area?TenantID=${tenantId}`,
      );
      const areas = response || [];
      setAllArea(areas);
      return areas;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.status === 404) {
        setAllArea([]);
        return [];
      }
      setAllArea([]);
      return [];
    }
  };

  const fetchStaffData = async (tenantId: any): Promise<StaffOption[]> => {
    try {
      const staffData = {
        search: '',
        sortBy: DEFAULT_SORT,
        order: DEFAULT_ORDER,
        status: null,
        page: 1,
        pageSize: DEFAULT_PAGE_SIZE,
        tenantID: tenantId,
        locationFilter: '',
        awardTagsFilter: '',
        qualificationFilter: '',
        positionsFilter: '',
        areaFilter: '',
        permissionFilter: '',
        payGroupFilter: '',
        payrollIDFilter: '00000000-0000-0000-0000-000000000000',
      };

      const response = await postData<StaffResponse>(
        'staff',
        `/api/staff`,
        staffData,
      );
      const allStaff = response?.staffResponseListWithoutTotalCount || [];

      const staffOptions: StaffOption[] = allStaff.map((s: Staff) => ({
        label: `${s.firstName || ''} ${s.lastName || ''}`.trim(),
        value: s.tblStaffId,
      }));

      setAllStaffOptions(staffOptions);
      return staffOptions;
    } catch {
      setAllStaffOptions([]);
      return [];
    }
  };

  const buildLocationData = (
    locations: Location[],
    areas: Area[],
    staffOptions: StaffOption[],
  ): Location[] =>
    locations.map((location: Location) => {
      const relatedAreas = areas.filter(
        (area: Area) => area.tenantLocationId === location.tenantLocationId,
      );
      const modifyTagsColors = relatedAreas.map((value: Area) =>
        processAreaData(value, staffOptions),
      );

      return {
        ...location,
        areas: modifyTagsColors,
        open: false,
      };
    });

  const fetchAndUpdateLocationData = useCallback(async () => {
    if (!id?.tenantId) {
      setLocationLoading(false);
      return {
        locations: [],
        allData: [],
        success: false,
        error: NO_TENANT_ERROR,
      };
    }

    setLocationLoading(true);

    try {
      const locationData = await fetchLocationData(id.tenantId);
      setAllLocation(locationData);

      const areaData = await fetchAreaData(id.tenantId);
      const staffOptions = await fetchStaffData(id.tenantId);

      const activeLocations = locationData.filter(
        (location) => !location.isArchived,
      );
      const modifiedOne = buildLocationData(
        activeLocations,
        areaData,
        staffOptions,
      );

      if (modifiedOne.length > 0) {
        modifiedOne[modifiedOne.length - 1].open = true;
      }
      const reversed = modifiedOne.reverse();

      setAllData(reversed);
      setLocationData(modifiedOne);
      setLocationLoading(false);

      return { locations: modifiedOne, allData: reversed, success: true };
    } catch (err: unknown) {
      setLocationLoading(false);
      return { locations: [], allData: [], success: false, error: err };
    }
  }, [
    id?.tenantId,
    setLocationData,
    setAllData,
    setLocationLoading,
    availableQualifications,
  ]);

  return {
    fetchAndUpdateLocationData,
    setAvailableQualifications,
    availableQualifications,
    allStaffOptions,
    allLocation,
    allArea,
  };
};

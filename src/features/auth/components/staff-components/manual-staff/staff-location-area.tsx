import { Grid2 as Grid, InputAdornment, TextField } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import CurrectIcon from '@/assets/Main-icons.svg';
import SearchIcon from '@/assets/SearchStaff.svg';
import AreaSelector from '@/components/ui/StateSelectWithSearch/AreaSelector';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import { getUserOrStaffAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';
import { usePermissionContext } from '@/context/permission-context';
import { useStaff } from '../reuseablestores';
interface FormFields {
  Areas: string;
  DefaultArea: string;
}
interface Area {
  tenantAreaId: string;
  areaName: string;
  locationName: string;
  areaColor: string;
  tenantLocationId: string;
}
type AreaSelection = {
  [locationId: string]: string[]; // tenantLocationId => array of tenantAreaId
};
interface AreaSelectorProps {
  handleNext?: () => void;
  handleBack?: () => void;
}

const StaffLocationArea: React.FC<AreaSelectorProps> = ({
  handleNext,
  handleBack,
}) => {
  const { hasPermission } = usePermissionContext();
  const { changeValueStaff, staffDetails } = useStaff();
  const staffPermission = {
    isView: hasPermission('StaffManagement.StaffManagement', 'view'),
    isManage: hasPermission('StaffManagement.StaffManagement', 'manage'),
    isDelete: hasPermission('StaffManagement.StaffManagement', 'delete'),
  };

  const [allArea, setAllArea] = useState<Area[]>([]);
  const [selectedAreaIds, setSelectedAreaIds] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [formData, setFormData] = useState<FormFields>({
    Areas: '',
    DefaultArea: '',
  });
  const [selectedAreas, setSelectedAreas] = useState<Record<string, any[]>>({});
  const formatAreasForApi = (selectedAreas: AreaSelection): string => {
    const formattedPairs: string[] = [];

    Object.entries(selectedAreas).forEach(([locationId, areaIds]) => {
      const uniqueAreaIds = Array.from(
        new Set(areaIds.map((a: any) => a.tenantAreaId || [])),
      );
      uniqueAreaIds.forEach((areaId) => {
        formattedPairs.push(`${locationId} > ${areaId}`);
      });
    });

    return formattedPairs.join(',');
  };
  const handleChangeArea = (newSelected: string[]) => {
    setSelectedAreaIds(newSelected);

    // Step 1: Create grouped selectedAreas with full detail
    const newGrouped: any = {};

    newSelected.forEach((areaId) => {
      const areaDetail: any = allArea.find((a) => a.tenantAreaId === areaId);
      if (areaDetail) {
        const locId = areaDetail.tenantLocationId;
        if (!newGrouped[locId]) newGrouped[locId] = [];
        newGrouped[locId].push(areaDetail); // Push full object
      }
    });

    setSelectedAreas(newGrouped);

    // Step 2: Reset DefaultArea only if it's no longer selected
    const selectedAreaNames = newSelected
      .map((id) => allArea.find((a) => a.tenantAreaId === id)?.areaName)
      .filter(Boolean); // remove undefined

    if (
      formData.DefaultArea &&
      !selectedAreaNames.includes(formData.DefaultArea)
    ) {
      setFormData((prev) => ({
        ...prev,
        DefaultArea: '',
      }));
    }
  };
  const id = getUserOrStaffAI();

  useEffect(() => {
    (async () => {
      try {
        const resposne: any = await getData(
          'tenant',
          `/api/Tenant/get-area?TenantID=${id?.tenantId}`,
        );

        setAllArea(resposne);
      } catch (err: any) {
        setAllArea([]);
        console.log(err);
      }
    })();
  }, []);

  useEffect(() => {
    if (!staffDetails?.locationWithArea || allArea.length === 0) return;

    const pairs = staffDetails.locationWithArea
      .split(',')
      .map((p: string) => p.trim())
      .map((p: string) => {
        const [locPart, areaPartRaw] = p.split('>').map((s) => s.trim());

        let areaName = areaPartRaw;
        let areaColor = '';

        if (areaPartRaw.includes('#')) {
          const [name, color] = areaPartRaw.split('#');
          areaName = name;
          areaColor = `#${color}`;
        }

        return {
          locationName: locPart,
          areaName: areaName.replace(/_+$/, ''),
          areaColor,
        };
      });

    const matchedAreas = pairs
      .map((pair: any) => {
        const match = allArea.find(
          (a) =>
            a.locationName.trim() === pair.locationName &&
            a.areaName.trim() === pair.areaName,
        );

        if (!match) return null;

        return {
          ...match,
          areaColor: pair.areaColor || match.areaColor || '#4f46e5',
        };
      })
      .filter(Boolean) as Area[];

    setSelectedAreaIds(matchedAreas.map((a) => a.tenantAreaId));

    const grouped: Record<string, Area[]> = {};
    matchedAreas.forEach((area) => {
      if (!grouped[area.tenantLocationId]) {
        grouped[area.tenantLocationId] = [];
      }
      grouped[area.tenantLocationId].push(area);
    });

    setSelectedAreas(grouped);
  }, [staffDetails, allArea]);

  const handleStaffArea = async () => {
    try {
      const paylod = {
        tblStaffId: staffDetails?.tblStaffId || '',
        areas: formatAreasForApi(selectedAreas) || '',
        defaultArea: formData.DefaultArea || '',
        modifiedBy: staffDetails?.tblUserId,
        tblTenantAreaIds: selectedAreaIds || [],
      };
      setLoading(true);
      await postData('staff', '/update-staff-manual-area', paylod);
      setLoading(false);
      toast.success('Staff Location/Areas updated successfully.');
      handleNext?.();
    } catch (error) {
      toast.error('Something went wrong Please try again later.');
      console.error('Error in handleStaffArea:', error);
    }
  };

  return (
    <div className="form-container">
      <div className="inner-form-section">
        <h5 className="inner-form-title">Location/Areas</h5>
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <div className="form-group">
              <label htmlFor="business-name" className="form-label">
                Select Location/Areas{' '}
                <InfoTooltip title=" Select Location/Areas" />
              </label>
              <AreaSelector
                allArea={allArea}
                onChange={handleChangeArea}
                value={selectedAreaIds}
              />
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 12 }}>
            <div className="form-group">
              {Object.keys(selectedAreas).length === 0 && (
                <div style={{ fontSize: 14, color: '#7a7e80' }}>
                  No location/areas selected
                </div>
              )}

              {Object.entries(selectedAreas).map(([locationId, areas]) => {
                const locationName =
                  areas[0]?.locationName || 'Unknown Location';

                return (
                  <div
                    key={locationId}
                    style={{
                      background: '#EAF7FB',
                      borderRadius: 12,
                      padding: '16px 20px',
                      marginBottom: 12,
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16 }}>
                        {locationName}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          color: '#6b7280',
                          marginBottom: 8,
                        }}
                      ></div>

                      {areas.map((area: any) => (
                        <div
                          key={area.tenantAreaId}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            marginBottom: 6,
                          }}
                        >
                          <div
                            style={{
                              width: 4,
                              height: 16,
                              borderRadius: 2,
                              backgroundColor: area.areaColor || '#4f46e5',
                            }}
                          />
                          <div style={{ fontSize: 14 }}>{area.areaName}</div>
                        </div>
                      ))}
                    </div>

                    <div style={{ fontSize: 13, color: '#6b7280' }}>
                      Primary location
                    </div>
                  </div>
                );
              })}
            </div>
          </Grid>

          <Grid size={12}>
            <h5 className="inner-form-title flex items-center justify-between">
              <span>Default payroll Area</span>
              <img src={CurrectIcon} alt="" />
            </h5>
            <div className="form-group input-search">
              <label htmlFor="business-name" className="form-label">
                Ankit Gajera's default Area for payroll and other purposes.
              </label>
              <TextField
                type="number"
                color="info"
                autoComplete="false"
                placeholder="Search for a Area or location"
                size="small"
                name="PostCode"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={SearchIcon} />
                      </InputAdornment>
                    ),
                    autoComplete: 'new-password',
                  },
                }}
              />
            </div>
            {/* <p className="text-sm text-gray-500 mb-2">
            Ankit Gajera's default Area for payroll and other purposes.
          </p>
          <div className="relative">
            <input
              type="text"
              id="defaultPayrollArea"
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              placeholder="Search for an Area or location"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 flex items-center pr-3"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-gray-500"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 3a7 7 0 100 14 7 7 0 000-14zm0 12a5 5 0 100-10 5 5 0 000 10z"
                  clipRule="evenodd"
                />
                <path d="M14.293 14.293a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414z" />
              </svg>
            </button>
          </div> */}
          </Grid>
        </Grid>
      </div>
      <div className="btn-column">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid
            size={{
              xs: staffPermission.isManage ? 12 : 6,
              xl: staffPermission.isManage ? 6 : 3,
            }}
          >
            <div className="btn-container btn-gap flex">
              <button onClick={handleBack} className="btn btn-dark">
                Back
              </button>
              {staffPermission.isManage && (
                <button
                  disabled={loading}
                  onClick={handleStaffArea}
                  className="btn btn-primary"
                >
                  Update & Next
                </button>
              )}
            </div>
          </Grid>
        </Grid>
      </div>
    </div>
  );
};

export default StaffLocationArea;

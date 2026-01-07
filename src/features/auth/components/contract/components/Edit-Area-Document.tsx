import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { EditAreaTemplateOptionProps } from '../types';
import { getData, postDataWithoutPayload } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import { Area } from '@/features/staff/leave/myleave/components/review-hours-table';
import AreaSelector from '@/components/ui/StateSelectWithSearch/AreaSelector';
import { toast } from 'react-toastify';

const EditAreaDocument = ({
  menuState,
  areaDetails,
  loadContracts,
}: EditAreaTemplateOptionProps) => {
  const user = getUserAI();
  const [, setLoading] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [areas, setAreas] = useState<Area[]>([]);
  const { handleSubmit, control, setValue } = useForm();
  const [selectedLocationArea, setSelectedLocationArea] = useState<string[]>(
    [],
  );

  useEffect(() => {
    fetchAreas();
  }, []);

  useEffect(() => {
    if (Array.isArray(areaDetails?.areas)) {
      const result = areaDetails.areas.flatMap((loc: any) =>
        loc.areaList.map((area: any) => `${loc.locationId} > ${area.areaId}`),
      );
      setSelectedLocationArea(result);
    }
  }, [areaDetails]);

  const parseAreas = (value: any): string[] => {
    if (!Array.isArray(value)) return [];

    return value.flatMap((loc: any) =>
      Array.isArray(loc.areaList) ? loc.areaList.map((a: any) => a.areaId) : [],
    );
  };

  useEffect(() => {
    if (areaDetails?.areas) {
      setValue(
        'areas',
        areaDetails?.areas ? parseAreas(areaDetails?.areas) : [],
      );
    }
  }, [areaDetails, setValue]);

  const fetchAreas = async () => {
    try {
      setLoading(true);
      const responseArea: any = await getData(
        'tenant',
        `/api/Tenant/get-area?TenantID=${user?.tenantId}`,
      );
      setAreas(responseArea);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error fetching areas:', error);
    }
  };

  const handleCloseDrawer = () => {
    menuState.resetDocument();
  };

  const onSubmit = async () => {
    setIsLoading(true);
    try {
      await postDataWithoutPayload(
        'staff',
        `/update-contract-document-area?contractId=${areaDetails?.id}&areas=${JSON.stringify(selectedLocationArea || '')}&modifiedBy=${user?.id}`,
      );

      toast.success(`Document area/location update successfully!`);
      handleCloseDrawer();
      loadContracts?.();
    } catch (err) {
      console.error('Contract creation failed:', err);
      toast.error('Error update document area/location. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderActions = () => {
    return [
      {
        label: 'Cancel',
        variant: 'dark' as const,
        onClick: () => {
          handleCloseDrawer();
        },
        type: 'button' as const,
        disabled: isLoading,
      },
      {
        label: 'Update Area/Location',
        onClick: handleSubmit(onSubmit),
        variant: 'primary' as const,
        type: 'submit' as const,
        disabled: isLoading,
      },
    ];
  };
  return (
    <PrimaryOffCanvas
      title={`Edit Area for ${areaDetails?.templateName}`}
      width="717px"
      side="right"
      open={menuState.document.editArea}
      onClose={handleCloseDrawer}
      actions={renderActions()}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-container">
          <div className="inner-form-section">
            <div className="form-group">
              <label
                htmlFor="contracts"
                className="form-label"
                style={{ color: '#222222' }}
              >
                Optionally scope this document to specific areas/locations
              </label>
              <Controller
                name="areas"
                control={control}
                render={({ field }) => (
                  <AreaSelector
                    allArea={areas}
                    onChange={(value) => field.onChange(value)}
                    getHierarchicalChangeID={(hierarchical) => {
                      setSelectedLocationArea(hierarchical);
                    }}
                    value={field.value || []}
                    placeholder="Select Area/Location"
                    placeholderSearch="Search Area/Location"
                  />
                )}
              />
              <div style={{ marginTop: '10px' }}>
                <label
                  htmlFor="#address-1"
                  className="form-label"
                  style={{ color: '#7a7e80', fontSize: '14px' }}
                >
                  If none are selected, this document will be available to all
                  areas
                </label>
              </div>
            </div>
          </div>
        </div>
      </form>
    </PrimaryOffCanvas>
  );
};

export default EditAreaDocument;

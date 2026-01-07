import React, { useCallback, useMemo } from 'react';

import GroupedSingleSelect, { AreaOption } from './GroupedSingleSelect';

export interface RawAreaOption {
  tenantAreaId: string;
  areaName: string;
  locationName: string;
  areaColor: string;
  tenantLocationId: string;
}

interface Props {
  allArea: RawAreaOption[];
  loading?: boolean;
  value: string; 
  onChange: (selected: any) => void;
  placeHolder?: string; 
}

const SingleAreaSelector: React.FC<Props> = ({
  allArea,
  loading,
  value,
  onChange,
  placeHolder,
}) => {
  
  const groupedOptions: AreaOption[] = useMemo(() => {
    return allArea.map((area) => ({
      label: area.areaName || '',
      value: area.tenantAreaId || '',
      areaColor: area.areaColor || '#E4DFED',
      tenantLocationId: area.tenantLocationId || '',
      locationName:
        area.locationName ||
        String(area.tenantLocationId) ||
        'Unknown Location',
    }));
  }, [allArea]);

  const handleChange = useCallback(
    (selected: any) => {
      onChange(selected);
    },
    [onChange],
  );
  return (
    <>
      <GroupedSingleSelect
        options={groupedOptions}
        selected={value}
        onChange={handleChange}
        placeholder={placeHolder || 'Search area'}
        disabled={loading}
      />
    </>
  );
};

export default SingleAreaSelector;

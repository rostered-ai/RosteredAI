import { Grid2 as Grid } from '@mui/material';
import React from 'react';

import GroupedMultiSelect, { AreaOption } from './GroupedMultiSelect';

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
  value: string[];
  placeholder?: string;
  placeholderSearch?: string;
  onChange: (selected: string[]) => void;
  onHierarchicalChange?: (hierarchicalNames: string[]) => void;
  getHierarchicalChangeID?: (hierarchicalNames: string[]) => void;
  error?: boolean;
}

const AreaSelector: React.FC<Props> = ({
  allArea,
  loading,
  value,
  placeholder = 'Select Area',
  placeholderSearch = 'Search Area',
  onChange,
  onHierarchicalChange,
  getHierarchicalChangeID,
  error = false,
}) => {
  const groupedOptions: AreaOption[] = allArea.map((area) => ({
    label: area.areaName || '',
    value: area.tenantAreaId || '',
    areaColor: area.areaColor || '#cccccc',
    tenantLocationId: area.tenantLocationId || '',
    locationName:
      area.locationName || String(area.tenantLocationId) || 'Unknown Location',
  }));

  return (
    <>
      <GroupedMultiSelect
        options={groupedOptions}
        selected={value}
        onChange={onChange}
        placeholder={placeholder}
        placeholderSearch={placeholderSearch}
        disabled={loading}
        onHierarchicalChange={onHierarchicalChange}
        getHierarchicalChangeID={getHierarchicalChangeID}
        error={error}
      />
    </>
  );
};

export default AreaSelector;

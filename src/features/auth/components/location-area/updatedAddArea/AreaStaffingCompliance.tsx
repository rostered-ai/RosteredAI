import React, { useState } from 'react'
import { Grid, TextField, InputAdornment } from '@mui/material';
import { Controller } from 'react-hook-form';
import InformationTooltipIcon from '../updatedAddLocation/InformationTooltipIcon';
import suburbIcon from '../../../../../assets/suburbIcon.svg';
import GenericAddStaffRatio from '@/components/ui/GenericAddStaffRatio/GenericAddStaffRatio';
import QualificationComponent from '../updatedAddLocation/QualificationComponent';
import GenericQualificationListingComponent from '@/components/ui/GenericQualificationListingComponent/GenericQualificationListingComponent';
import { AreaStaffingComplianceProps } from './type';
import { AreaFormValues } from './validationSchema';
import MultiSelectSearch from '@/components/ui/StateSelectWithSearch/MultiSelectSearch';

const AreaStaffingCompliance = ({ errors, control, fields, append, remove, allTrainingOptions, selectedQualification, setSelectedQualification, setValue, getValues, trigger }: AreaStaffingComplianceProps) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    return (
        <>
            <h5 className="inner-form-title" style={{ color: '#222222' }}>Area Staffing Compliance Requirement <InformationTooltipIcon title="Area Staffing Compliance Requirement" /></h5>
            <Grid container
                spacing={{ xs: 1, sm: 2, md: 3 }}>
                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className='form-group'>
                        <label className="form-label" style={{ color: '#222222' }}>
                            Training Requirement <InformationTooltipIcon title="Training Requirement" />
                        </label>
                        <Controller
                            name="trainingReq"
                            control={control}
                            render={({ field }) => (
                                <MultiSelectSearch
                                    name="trainingReq"
                                    options={allTrainingOptions || []}
                                    value={field.value || []}
                                    onChange={(selectedArr) => {
                                        const uniqueArr = Array.isArray(selectedArr)
                                            ? Array.from(new Set(selectedArr.filter(Boolean)))
                                            : [];
                                        field.onChange(uniqueArr);
                                    }}
                                    searchConfig={{
                                        placeholder: 'Search Training',
                                        maxHeight: 250,
                                        fontColor: '#222',
                                        fontWeight: 500,
                                        selectBoxHeight: '20px',
                                        maxLength: 40,
                                    }}
                                    error={!!errors.trainingReq}
                                />
                            )}
                        />
                    </div>
                </Grid>

                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className='form-group'>
                        <label className="form-label" style={{ color: '#222222' }}>
                            Area Capacity <InformationTooltipIcon title="Area Capacity" />
                        </label>
                        <Controller
                            name="areaCapacity"
                            control={control}
                            render={({ field }) => {
                                const isEmpty = field.value === undefined || field.value === null || (typeof field.value === 'string' && field.value === '');
                                const showError = !!errors.areaCapacity && !isEmpty;
                                const value = field.value === undefined || field.value === null ? '' : String(field.value);
                                return (
                                    <TextField
                                        {...field}
                                        value={value}
                                        placeholder="Enter Area Capacity"
                                        type="number"
                                        color="info"
                                        size="small"
                                        fullWidth
                                        error={showError}
                                        helperText={showError ? errors.areaCapacity?.message?.toString() : ''}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                            const value = e.target.value;
                                            field.onChange(value === '' ? null : Number(value));
                                        }}
                                        onKeyDown={(e) => {
                                            if (["e", "E", "+", "-", "."].includes(e.key)) {
                                                e.preventDefault();
                                            }
                                        }}
                                        sx={{
                                            '& .MuiInputBase-input': {
                                                boxSizing: 'border-box',
                                                display: 'flex',
                                                alignItems: 'center',
                                            },
                                        }}
                                        slotProps={{
                                            input: {
                                                inputProps: {
                                                    maxLength: 100,
                                                },
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <img alt="icon" src={suburbIcon} />
                                                    </InputAdornment>
                                                ),
                                            },
                                        }}
                                    />
                                )
                            }}
                        />
                    </div>
                </Grid>
            </Grid>

            <h6 className="form-group-title" style={{ color: '#222222' }}>Minimum Staff Ratio (Under the Roof Ratio)</h6>
            <GenericAddStaffRatio errors={errors} control={control} fields={fields} remove={remove} append={append} trigger={trigger} />

            <h6 className="form-group-title" style={{ color: '#222222' }}>Qualification Requirements (Under the Roof)</h6>
            <div className="form-group">
                <h6 className="form-label" style={{ color: '#222222' }}>Qualification</h6>
                <QualificationComponent<AreaFormValues>
                    anchorEl={anchorEl}
                    setAnchorEl={setAnchorEl}
                    selectedQualification={selectedQualification}
                    setSelectedQualification={setSelectedQualification}
                    control={control}
                    setValue={setValue}
                    getValues={getValues}
                />
            </div>
            <Grid
                container
                spacing={{ xs: 1, sm: 2, md: 3 }}
            >
                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                    <GenericQualificationListingComponent control={control} errors={errors} selectedQualification={selectedQualification} />
                </Grid>
            </Grid>
        </>
    )
}

export default AreaStaffingCompliance
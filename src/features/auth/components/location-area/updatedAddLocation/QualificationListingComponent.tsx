import React from 'react';
import { TextField } from '@mui/material';
import { Controller } from 'react-hook-form';
import { Grid } from '@mui/material';
import { QualificationListingComponentProps } from './type';
import { InformationTooltipWithoutAsterisk } from './InformationTooltipIcon';


const QualificationListingComponent = ({
    control,
    errors,
    selectedQualification,
}: QualificationListingComponentProps) => {
    if (!selectedQualification || selectedQualification.length === 0) return null;

    const dynamicErrors = errors.dynamicQualifications as Record<string, any>;

    return (
        <Grid container spacing={2} mt={1}>
            {selectedQualification.map(({ id, reqQualification }) => (
                <Grid item xs={12} sm={6} md={6} lg={6} xl={6} key={id}>
                    <div className="form-group">
                        <InformationTooltipWithoutAsterisk
                            title={`${reqQualification} Required Staff`}
                            labelName={`Required Staff For ${reqQualification}`.slice(0, 40)}
                        />
                        <Controller
                            name={`dynamicQualifications.${id}`}
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    fullWidth
                                    size="small"
                                    type="number"
                                    placeholder={`${reqQualification} Required Staff`}
                                    onKeyDown={(e) => {
                                        if (["e", "E", "+", "-", "."].includes(e.key)) {
                                            e.preventDefault();
                                        }
                                    }}
                                    error={!!dynamicErrors?.[id]}
                                    helperText={dynamicErrors?.[id]?.message || ''}
                                    onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                />
                            )}
                        />
                    </div>
                </Grid>
            ))}
        </Grid>
    );
};

export default QualificationListingComponent;

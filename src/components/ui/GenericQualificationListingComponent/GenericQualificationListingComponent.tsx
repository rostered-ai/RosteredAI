import { TextField } from '@mui/material';
import { Controller, useWatch, Control, FieldErrors } from 'react-hook-form';
import { Grid2 as Grid } from '@mui/material';
import { InformationTooltipWithoutAsterisk } from '@/features/auth/components/location-area/updatedAddLocation/InformationTooltipIcon';

interface Qualification {
    reqQualification: string;
    id: number;
}

interface GenericQualificationListingComponentProps<T extends Record<string, any> & { dynamicQualifications?: Record<string, any> }> {
    control: Control<T>;
    errors: FieldErrors<T>;
    selectedQualification: Qualification[];
}

const GenericQualificationListingComponent = <T extends Record<string, any> & { dynamicQualifications?: Record<string, any> }>({
    control,
    errors,
    selectedQualification,
}: GenericQualificationListingComponentProps<T>) => {
    if (!selectedQualification || selectedQualification.length === 0) return null;

    const dynamicErrors = errors.dynamicQualifications as Record<string, any>;
    const dynamicQualificationValues = useWatch({ control, name: 'dynamicQualifications' as any });

    const mergedQualifications = selectedQualification.map(q => ({
        ...q,
        requiredStaff: dynamicQualificationValues?.[q.id] ?? null,
    }));

 

    return (
        <Grid container spacing={2} mt={1}>
            {selectedQualification.map(({ id, reqQualification }) => (
                <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }} key={id}>
                    <div className="form-group">
                        <InformationTooltipWithoutAsterisk
                            title={`${reqQualification} Required Staff`}
                            labelName={`${reqQualification} Required Staff`}
                        />
                        <Controller
                            name={`dynamicQualifications.${id}` as any}
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    fullWidth
                                    size="small"
                                    type="number"
                                    placeholder={`${reqQualification} Required Staff`}
                                    error={!!dynamicErrors?.[id]}
                                    helperText={dynamicErrors?.[id]?.message}
                                    onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                    onKeyDown={(e) => {
                                        // Prevent 'e', 'E', '+', '-', '.' from being entered
                                        if (["e", "E", "+", "-", "."].includes(e.key)) {
                                            e.preventDefault();
                                        }
                                    }}
                                />
                            )}
                        />
                    </div>
                </Grid>
            ))}
        </Grid>
    );
};

export default GenericQualificationListingComponent;

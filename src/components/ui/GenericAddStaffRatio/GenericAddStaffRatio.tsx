import { InformationTooltipWithoutAsterisk } from '@/features/auth/components/location-area/updatedAddLocation/InformationTooltipIcon'
import { Controller, Control, FieldErrors, FieldArrayWithId, UseFieldArrayRemove } from 'react-hook-form'
import { Grid, TextField } from '@mui/material';
import AddIcon from '@/assets/AddIcon.svg';
import deleteIcon from '@/assets/deleteIcon.svg';

interface StaffRatio {
    minAttendees: number | null;
    maxAttendees: number | null;
    requiredStaff: number | null;
}

interface GenericAddStaffRatioProps<T extends Record<string, any> & { staffRatio: StaffRatio[] }> {
    control: Control<T>;
    errors: FieldErrors<T>;
    fields: FieldArrayWithId<T, any, 'id'>[];
    append: (value: StaffRatio) => void;
    remove: UseFieldArrayRemove;
    trigger?: (name?: keyof T | (keyof T)[]) => Promise<boolean>;
}

const GenericAddStaffRatio = <T extends Record<string, any> & { staffRatio: StaffRatio[] }>({
    fields,
    errors,
    control,
    remove,
    append,
    trigger
}: GenericAddStaffRatioProps<T>) => {
    const handleChange = async (field: any, value: string) => {
        field.onChange(value === '' ? null : Number(value));
        // Trigger validation for all staff ratios when any field changes
        if (trigger) {
            await trigger('staffRatio' as keyof T);
        }
    };

    return (
        <>
            {fields?.map((item, index) => (
                <div className='grid-with-remove' key={item.id}>
                    <Grid container
                        rowSpacing={1}
                        columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                    >
                        {/* Min Attendees */}
                        <Grid item xs={12} sm={6} md={4} lg={4} xl={4}>
                            <div className='form-group'>
                                <InformationTooltipWithoutAsterisk title="Minimum number of attendees" labelName="Min Attendees" />
                                <Controller
                                    name={`staffRatio.${index}.minAttendees` as any}
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            type="number"
                                            placeholder="Enter Minimum Attendees"
                                            fullWidth
                                            size='small'
                                            error={!!(errors.staffRatio as any)?.[index]?.minAttendees}
                                            helperText={
                                                (errors.staffRatio as any)?.[index]?.minAttendees?.message || ''
                                            }
                                            onChange={e => handleChange(field, e.target.value)}
                                            onKeyDown={(e) => {
                                                if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                                                    e.preventDefault();
                                                }
                                            }}
                                        />
                                    )}
                                />
                            </div>
                        </Grid>

                        {/* Max Attendees */}
                        <Grid item xs={12} sm={6} md={4} lg={4} xl={4}>
                            <div className='form-group'>
                                <InformationTooltipWithoutAsterisk title="Maximum number of attendees" labelName="Max Attendees" />
                                <Controller
                                    name={`staffRatio.${index}.maxAttendees` as any}
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            type="number"
                                            placeholder="Enter Maximum Attendees"
                                            fullWidth
                                            size='small'
                                            error={!!(errors.staffRatio as any)?.[index]?.maxAttendees}
                                            helperText={
                                                (errors.staffRatio as any)?.[index]?.maxAttendees?.message || ''
                                            }
                                            onChange={e => handleChange(field, e.target.value)}
                                            onKeyDown={(e) => {
                                                // Prevent 'e', 'E', '+', '-', '.' from being entered
                                                if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                                                    e.preventDefault();
                                                }
                                            }}
                                        />
                                    )}
                                />
                            </div>
                        </Grid>

                        {/* Required Staff */}
                        <Grid item xs={12} sm={6} md={4} lg={4} xl={4}>
                            <div className='form-group'>
                                <InformationTooltipWithoutAsterisk title="Required number of staff" labelName="Required staff" />
                                <Controller
                                    name={`staffRatio.${index}.requiredStaff` as any}
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            type="number"
                                            placeholder="Enter Required Staff"
                                            fullWidth
                                            size='small'
                                            error={!!(errors.staffRatio as any)?.[index]?.requiredStaff}
                                            helperText={
                                                (errors.staffRatio as any)?.[index]?.requiredStaff?.message || ''
                                            }
                                            onChange={e => handleChange(field, e.target.value)}
                                            onKeyDown={(e) => {
                                                // Prevent 'e', 'E', '+', '-', '.' from being entered
                                                if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                                                    e.preventDefault();
                                                }
                                            }}
                                        />
                                    )}
                                />
                            </div>
                        </Grid>
                        <Grid item xs={12} sm={6} md={4} lg={4} xl={4} className='remove-btn-col'>
                            {/* Delete Button */}
                            <label className="form-label">&nbsp;</label>
                            < button
                                className="btn btn-outline-danger btn-small copy-btn"
                                onClick={() =>
                                    remove(index)
                                }
                            >
                                <img
                                    src={deleteIcon}
                                    alt="delete-icon"
                                />
                                <span>Delete</span>
                            </button >
                        </Grid>
                    </Grid>
                </div >
            ))}

            <div className='form-group'>
                <button
                    className='btn-add-field'
                    onClick={() =>
                        append({ minAttendees: null, maxAttendees: null, requiredStaff: null })
                    }
                >
                    <img src={AddIcon} alt="delete" />
                    <span>Add Staff Ratio</span>
                </button>
            </div>
        </>
    )
}

export default GenericAddStaffRatio

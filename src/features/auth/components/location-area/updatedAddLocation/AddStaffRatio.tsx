import { InformationTooltipWithoutAsterisk } from './InformationTooltipIcon'
import { Controller } from 'react-hook-form'
import { Grid, TextField } from '@mui/material';
import AddIcon from '../../../../../assets/AddIcon.svg';
import deleteIcon from '../../../../../assets/deleteIcon.svg';
import { AddStaffRatioProps } from './type';

const AddStaffRatio = ({ fields, errors, control, remove, append, trigger }: AddStaffRatioProps) => {
    const handleChange = async (field: any, value: string) => {
        field.onChange(value === '' ? null : Number(value));
        if (trigger) {
            await trigger('staffRatios');
        }
    };

    return (
        <>
            {fields?.map((item, index) => (
                <div className='grid-with-remove' key={item.id}>
                    <Grid
                        container
                        rowSpacing={1}
                        columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                        key={item.id}>
                        <Grid item xs={12} sm={6} md={4} lg={4} xl={4}>
                            <div className='form-group'>
                                <InformationTooltipWithoutAsterisk title="Minimum number of attendees" labelName="Min Attendees" />
                                <Controller
                                    name={`staffRatios.${index}.minAttendees`}
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            type="number"
                                            placeholder="Enter Minimum Attendees"
                                            fullWidth
                                            size='small'
                                            error={!!(errors.staffRatios as any)?.[index]?.minAttendees}
                                            helperText={
                                                (errors.staffRatios as any)?.[index]?.minAttendees?.message || ''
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

                        <Grid item xs={12} sm={6} md={4} lg={4} xl={4}>
                            <div className='form-group'>
                                <InformationTooltipWithoutAsterisk title="Maximum number of attendees" labelName="Max Attendees" />
                                <Controller
                                    name={`staffRatios.${index}.maxAttendees`}
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            type="number"
                                            placeholder="Enter Maximum Attendees"
                                            fullWidth
                                            error={!!(errors.staffRatios as any)?.[index]?.maxAttendees}
                                            helperText={
                                                (errors.staffRatios as any)?.[index]?.maxAttendees?.message || ''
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

                        <Grid item xs={12} sm={6} md={4} lg={4} xl={4}>
                            <div className='form-group'>
                                <InformationTooltipWithoutAsterisk title="Required number of staff" labelName="Required staff" />
                                <Controller
                                    name={`staffRatios.${index}.requiredStaff`}
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            type="number"
                                            placeholder="Enter Required Staff"
                                            fullWidth
                                            error={!!(errors.staffRatios as any)?.[index]?.requiredStaff}
                                            helperText={
                                                (errors.staffRatios as any)?.[index]?.requiredStaff?.message || ''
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
                        <Grid item xs={12} sm={6} md={4} lg={4} xl={4} className='remove-btn-col'>
                            <label className="form-label">&nbsp;</label>
                            <button
                                className="btn btn-outline-danger btn-small copy-btn"
                                onClick={() =>
                                    remove(index)
                                }
                                aria-label={`Delete staff ratio ${index + 1}`}
                            >
                                <img
                                    src={deleteIcon}
                                    alt="delete-icon"
                                />
                                <span>Delete</span>
                            </button>
                        </Grid>

                    </Grid>
                </div >
            ))}

            <div className='form-group'>
                <button
                    className='btn-add-field'
                    type='button'
                    onClick={e => {
                        e.preventDefault();
                        append({ minAttendees: null, maxAttendees: null, requiredStaff: null });
                    }}
                >
                    <img src={AddIcon} alt="add-staff-ratio" />
                    <span>Add Staff Ratio</span>
                </button>
            </div>
        </>
    )
}

export default AddStaffRatio
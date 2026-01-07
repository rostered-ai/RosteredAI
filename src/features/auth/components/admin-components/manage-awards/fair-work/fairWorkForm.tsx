import { useEffect } from 'react';
import {
    Grid2 as Grid,
    CircularProgress,
    TextField,
} from '@mui/material';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DesktopDatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { fairWorkFormSchema } from "../schema";
import { FairWorkFormProps, FairWorkFormValues } from "../type";

const industryOptions = [
    { label: 'Hospitality', value: 'Hospitality' },
    { label: 'Healthcare', value: 'Healthcare' },
];

export default function FairWorkForm({
    open,
    onClose,
    awardData,
}: Readonly<FairWorkFormProps>) {
    const {
        control,
        handleSubmit,
        reset,
        formState: { isSubmitting, errors },
    } = useForm<FairWorkFormValues>({
        resolver: zodResolver(fairWorkFormSchema),
        mode: 'onBlur',
        defaultValues: {
            awardName: '',
            awardCode: '',
            awardLabel: '',
            awardDescription: '',
            industry: '',
            effectiveFrom: '',
            notes: '',
        },
    });


    useEffect(() => {
        if (awardData) {
            reset({
                awardName: awardData.awardName,
                awardCode: awardData.awardCode,
                industry: awardData.industry,
            });
        }
    }, [awardData, reset]);

    const onSubmit = (values: FairWorkFormValues) => {
        console.log('INSTALL PAYLOAD', values);
        toast.success('Award installed successfully');
        onClose();
    };

    const actions = [
        {
            label: 'Cancel',
            onClick: onClose,
            variant: 'dark',
            disabled: isSubmitting,
        },
        {
            label: 'Install And Configure',
            onClick: handleSubmit(onSubmit),
            variant: 'primary',
            disabled: isSubmitting,
        },
    ];

    return (
        <PrimaryOffCanvas
            title={`Award Install: ${awardData?.awardName ?? ''}`}
            width="717px"
            side="right"
            open={open}
            onClose={onClose}
            actions={actions}
        >
            <div className="form-container">
                <div className="inner-form-section">
                    {isSubmitting ? (
                        <CircularProgress />
                    ) : (
                        <Grid container>
                            {/* Award Name (disabled, API driven) */}
                            <Grid size={12} className="form-group">
                                <label htmlFor="awardName" className="form-label">Award Name</label>
                                <Controller
                                    name="awardName"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            fullWidth
                                            size="small"
                                            disabled
                                        />
                                    )}
                                />
                            </Grid>

                            {/* Award Code (disabled, API driven) */}
                            <Grid size={12} className="form-group">
                                <label htmlFor="awardCode" className="form-label">Award Code</label>
                                <Controller
                                    name="awardCode"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            fullWidth
                                            size="small"
                                            disabled
                                        />
                                    )}
                                />
                            </Grid>

                            {/* Award Label */}
                            <Grid size={12} className="form-group">
                                <label htmlFor="awardLabel" className="form-label">
                                    Award Label <span style={{ color: 'red' }}>*</span>
                                </label>
                                <Controller
                                    name="awardLabel"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            fullWidth
                                            size="small"
                                            placeholder="Enter Award Label"
                                            error={!!errors.awardLabel}
                                            helperText={errors.awardLabel?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            {/* Award Description */}
                            <Grid size={12} className="form-group">
                                <label htmlFor="awardDescription" className="form-label">Award Description</label>
                                <Controller
                                    name="awardDescription"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            fullWidth
                                            multiline
                                            rows={3}
                                            size="small"
                                            placeholder="Enter description"
                                        />
                                    )}
                                />
                            </Grid>

                            {/* Industry */}
                            <Grid size={12} className="form-group">
                                <label htmlFor="industry" className="form-label">
                                    Industry/Sector <span style={{ color: 'red' }}>*</span>
                                </label>
                                <Controller
                                    name="industry"
                                    control={control}
                                    render={({ field }) => (
                                        <SearchableSelect
                                            name="industry"
                                            options={industryOptions}
                                            value={field.value}
                                            onChange={field.onChange}
                                            error={!!errors.industry}
                                            placeholder="Select Industry"
                                        />
                                    )}
                                />
                            </Grid>

                            {/* Effective From */}
                            <Grid size={12} className="form-group">
                                <label htmlFor="effectiveFrom" className="form-label">
                                    Effective From <span style={{ color: 'red' }}>*</span>
                                </label>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <Controller
                                        name="effectiveFrom"
                                        control={control}
                                        render={({ field }) => (
                                            <DesktopDatePicker
                                                value={field.value ? dayjs(field.value) : null}
                                                onChange={(date) =>
                                                    field.onChange(
                                                        date ? date.startOf('day').toISOString() : '',
                                                    )
                                                }
                                                slotProps={{
                                                    textField: {
                                                        size: 'small',
                                                        fullWidth: true,
                                                        error: !!errors.effectiveFrom,
                                                        helperText: errors.effectiveFrom?.message,
                                                        placeholder: 'Select Effective Date',
                                                    },
                                                }}
                                            />
                                        )}
                                    />
                                </LocalizationProvider>
                            </Grid>

                            {/* Notes */}
                            <Grid size={12} className="form-group">
                                <label htmlFor="notes" className="form-label">Notes</label>
                                <Controller
                                    name="notes"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            fullWidth
                                            multiline
                                            rows={3}
                                            size="small"
                                            placeholder="Enter notes"
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    )}
                </div>
            </div>
        </PrimaryOffCanvas>
    );
}

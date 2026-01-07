import React, { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'react-toastify';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas'
import MultiFileUploaderCard from '@/components/ui/logo-uploader/variants/MultiFileUploaderCard';
import ControllerTextField from '../../location-area/updatedAddLocation/ControllerTextField';
import { FieldLimits } from '@/constants/fieldLimits';
import { Checkbox, FormControlLabel, FormGroup, FormHelperText, Grid, TextareaAutosize } from '@mui/material';
import ColorPickerTextField from '@/components/ui/color-picker/colorpickertextfield';
import DeleteTagIcons from '@/assets/DeleteTagIcons.svg';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import InformationTooltipIcon from '../../location-area/updatedAddLocation/InformationTooltipIcon';
import { ExistingContractDocumentPanelProps } from '../types';

const CalendarIcon = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
    >
        <path
            d="M4.9 0V1.4H9.1V0H10.5V1.4H13.3C13.6866 1.4 14 1.7134 14 2.1V13.3C14 13.6866 13.6866 14 13.3 14H0.7C0.313404 14 0 13.6866 0 13.3V2.1C0 1.7134 0.313404 1.4 0.7 1.4H3.5V0H4.9ZM12.6 7H1.4V12.6H12.6V7ZM4.2 8.4V9.8H2.8V8.4H4.2ZM7.7 8.4V9.8H6.3V8.4H7.7ZM11.2 8.4V9.8H9.8V8.4H11.2ZM3.5 2.8H1.4V5.6H12.6V2.8H10.5V4.2H9.1V2.8H4.9V4.2H3.5V2.8Z"
            fill="#01ADEF"
        />
    </svg>
);

const EmploymentTypeOption = [{ label: 'Full-Time', value: 'Full-Time' }, { label: 'Part-Time', value: 'Part-Time' }, { label: 'Casual', value: 'Casual' }, { label: 'Contractor', value: 'Contractor' }, { label: 'Intern', value: 'Intern' }, { label: 'Volunteer', value: 'Volunteer' }]

const ExistingContractDocumentPanel = ({ menuState }: ExistingContractDocumentPanelProps) => {

    const [uploadedFiles] = useState<File[]>([]);
    const [color, setColor] = useState('#FFF3E0');
    const [allvalue, setAllvalue] = useState<{ tag: string; color: string }[]>(
        [],
    );

    const { handleSubmit, control, formState: { errors } } = useForm()
    const onSubmit = () => { }
    const renderActions = () => {
        return [
            {
                label: 'Cancel',
                variant: 'dark' as const,
                onClick: () => { handleCloseDrawer(); },
                type: 'button' as const,
                disabled: menuState.isLoading
            },
            {
                label: menuState.isLoading ? 'Creating...' : 'Next',
                onClick: handleSubmit(onSubmit),
                variant: 'primary' as const,
                type: 'submit' as const,
                disabled: menuState.isLoading
            },
        ]
    }

    const handleCloseDrawer = () => {
        menuState.resetDocument();
    }

    const handleRemove = (event: React.MouseEvent, index: number) => {
        event.preventDefault();
        const oldValues = [...allvalue];
        oldValues.splice(index, 1);
        setAllvalue(oldValues);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <PrimaryOffCanvas
                title='Create Contract Template'
                width='xl'
                side='right'
                open={menuState.document.existing}
                onClose={handleCloseDrawer}
                actions={renderActions()}
            >
                <div className='form-container'>
                    <div className="inner-form-section">
                        <div className="form-group">
                            <MultiFileUploaderCard
                                savedFiles={uploadedFiles}
                                maxFiles={5}
                                onChange={() => { }}
                                onRemove={() => { }}
                                placeholder="Upload File"
                                text="Restrict to .pdf only (max size 15MB)"
                            />
                        </div>
                        <div className='form-group'>
                            <label htmlFor="#address-1" className="form-label" style={{ color: '#222222' }}>
                                Template Name <span style={{ color: 'red' }}>*</span></label>
                            <ControllerTextField
                                name="templatename"
                                id="text-business-name"
                                type="text"
                                color="info"
                                size="small"
                                control={control}
                                errors={errors}
                                placeholder="Enter the name of contract"
                                maxLength={100}
                                onKeyDown={(e) => {
                                    if (["<", ">"].includes(e.key)) {
                                        e.preventDefault();
                                    }
                                }}
                            />
                        </div>
                        <div className='form-group'>
                            <label htmlFor="#address-1" className="form-label" style={{ color: '#222222' }}>
                                Description </label>
                            <TextareaAutosize
                                minRows={3}
                                className="custom-leave-textarea autosize-textarea"
                                maxLength={FieldLimits.contractDescription}
                                placeholder='Enter Description'
                            />
                        </div>
                        <div className='form-group'>
                            <label htmlFor="#address-1" className="form-label" style={{ color: '#222222' }}>
                                Employment Type <span style={{ color: 'red' }}>*</span></label>
                            <Controller
                                name="state"
                                control={control}
                                render={({ field }) => (
                                    <SearchableSelect
                                        name="state"
                                        options={EmploymentTypeOption}
                                        value={field.value || ''}
                                        onChange={(value) => field.onChange(value)}
                                        error={!!errors.state}
                                        placeholder="Select Type"
                                        searchConfig={{
                                            placeholder: 'Search',
                                        }}
                                    />
                                )}
                            />
                        </div>
                        <div className='form-group'>
                            <label htmlFor="#address-1" className="form-label" style={{ color: '#222222' }}>
                                Department & Role <span style={{ color: 'red' }}>*</span></label>
                            <Controller
                                name="state"
                                control={control}
                                render={({ field }) => (
                                    <SearchableSelect
                                        name="state"
                                        options={[]}
                                        value={field.value || ''}
                                        onChange={(value) => field.onChange(value)}
                                        error={!!errors.state}
                                        placeholder="Select Type"
                                        searchConfig={{
                                            placeholder: 'Search',
                                        }}
                                    />
                                )}
                            />
                        </div>
                        <div className='form-group'>
                            <InformationTooltipIcon title="Add Tags with Colours" labelName="Add Tags with Colours" />
                            <ColorPickerTextField
                                color={color}
                                setColor={setColor}
                                setAllvalue={(
                                    newValuesOrUpdater:
                                        | { tag: string; color: string }[]
                                        | ((
                                            prev: { tag: string; color: string }[],
                                        ) => { tag: string; color: string }[]),
                                ) => {
                                    const resolvedNewValues =
                                        typeof newValuesOrUpdater === 'function'
                                            ? newValuesOrUpdater(allvalue)
                                            : newValuesOrUpdater;

                                    if (resolvedNewValues.length === 0 || resolvedNewValues.length <= allvalue.length) {
                                        return;
                                    }

                                    const newTag = resolvedNewValues[resolvedNewValues.length - 1];

                                    if (!newTag?.tag?.trim()) {
                                        return;
                                    }

                                    const isDuplicate = allvalue.some(
                                        (item) =>
                                            item.tag?.toLowerCase().trim() ===
                                            newTag.tag?.toLowerCase().trim(),
                                    );

                                    if (isDuplicate) {
                                        toast.error(
                                            `"${newTag.tag}" tag already exists. Please choose a different tag.`
                                        );
                                        return;
                                    }

                                    setAllvalue([...allvalue, newTag]);
                                }}
                                placeholder="Add Tag and Create New Tag"
                                helperText={false}
                            />
                            <Grid container spacing={1}>
                                {allvalue?.map((value: any, index: any) => (
                                    <Grid key={value}>
                                        <div
                                            style={{
                                                backgroundColor: value.color,
                                            }}
                                            className="mx-1 mt-2 flex items-center  gap-2 rounded-3xl
                                                                    p-1 pl-4 "
                                        >
                                            {value.tag}{' '}
                                            <button
                                                className="rounded-full bg-white p-1 py-1.5"
                                                onClick={(event: any) => handleRemove(event, index)}
                                            >
                                                <img
                                                    className="size-4"
                                                    src={DeleteTagIcons}
                                                    alt="delete-icon"
                                                />
                                            </button>
                                        </div>
                                    </Grid>
                                ))}
                            </Grid>
                        </div>
                        <div className='form-group'>
                            <label htmlFor="#address-1" className="form-label" style={{ color: '#222222' }}>
                                Effective From Date <InformationTooltipIcon title="Effective From Date" /></label>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DatePicker
                                    format="DD-MM-YYYY" // 👈 This controls display format
                                    value={null}
                                    slots={{ openPickerIcon: CalendarIcon }}
                                    slotProps={{
                                        textField: {
                                            // Add any props you want to pass to the TextField here
                                            placeholder: 'Employment end date'
                                        },
                                        popper: {
                                            sx: {
                                                '& .MuiMultiSectionDigitalClockSection-root': {
                                                    minWidth: 80,
                                                },
                                            },
                                        },
                                    }}
                                />
                            </LocalizationProvider>
                        </div>
                        <div className='form-group'>
                            <InformationTooltipIcon title="Areas/Location" labelName="Areas/Location" />
                            <Controller
                                name="state"
                                control={control}
                                render={({ field }) => (
                                    <SearchableSelect
                                        name="state"
                                        options={[]}
                                        value={field.value || ''}
                                        onChange={(value) => field.onChange(value)}
                                        error={!!errors.state}
                                        placeholder="Select Areas/Location"
                                        searchConfig={{
                                            placeholder: 'Search Areas/Location',
                                        }}
                                    />
                                )}
                            />
                            {typeof errors.state?.message === 'string' && (
                                <FormHelperText error>
                                    {errors.state.message}
                                </FormHelperText>
                            )}
                        </div>
                        <div className="form-group" style={{ marginBottom: '5px' }}>
                            <label
                                htmlFor="#address-1"
                                className="form-label"
                                style={{ color: '#7a7e80', fontSize: '14px' }}
                            >
                                If none are selected, this document will be available to all
                                areas
                            </label>
                        </div>
                        <div className="form-group">
                            <FormGroup>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            icon={
                                                <img
                                                    src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                                                    alt="unchecked"
                                                    style={{ width: 18, height: 18 }}
                                                />
                                            }
                                            checkedIcon={
                                                <img
                                                    src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                                                    alt="checked"
                                                    style={{ width: 18, height: 18 }}
                                                />
                                            }
                                        // checked={hasSplitHours}
                                        // onChange={(e) => setHasSplitHours(e.target.checked)}
                                        />
                                    }
                                    label="Acknowledgement Required?"
                                    style={{ color: '#222222' }}
                                />
                            </FormGroup>
                        </div>
                    </div>
                </div>
            </PrimaryOffCanvas>
        </form >
    )
}

export default ExistingContractDocumentPanel;
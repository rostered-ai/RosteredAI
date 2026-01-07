import { Control, FieldArrayWithId, FieldErrors, UseFieldArrayAppend, UseFieldArrayRemove } from "react-hook-form";
import { OverridableStringUnion } from '@mui/types';
import { TextFieldPropsSizeOverrides } from '@mui/material/TextField';
import { DrawerState } from "../type";
import { Dispatch, SetStateAction } from "react";
import { parseGoogleAddress } from "@/components/ui/GoogleAddressAutocomplete";
import { LocationFormValues } from "./validationSchema";

export interface AddLocationProps {
    openDrawer: boolean;
    setOpenDrawer: React.Dispatch<React.SetStateAction<DrawerState>>;
}

export interface InformationTooltipIconProps {
    title?: string;
    labelName?: string;
    isRequired?: boolean;
}

export interface GooglePlacesInputProps {
    apiKey: string;
    countryCode?: string;
    labelName?: string;
    placeholder?: string;
    name?: string;
    onPlaceSelected: (place: google.maps.places.PlaceResult) => void;
}

export interface StaffRatio {
    minAttendees: number | null;
    maxAttendees: number | null;
    requiredStaff: number | null;
}

export interface FormValues {
    staffRatios: StaffRatio[];
}

type OptionType = { label: string; value: string };

export interface CommonFormFieldProps {
    control: Control<LocationFormValues>;
    errors: FieldErrors<LocationFormValues>;
    stateOptions?: OptionType[];
    handleGoogleAddress?: (parsed: ReturnType<typeof parseGoogleAddress>, lat: string, lng: string, place: any) => void;
    allStaffOptions?: { label: string; value: string }[];
    allLocationsGroupOptions?: { label: string; value: string }[];
    contactPersonOption?: { label: string; value: string }[];
    onContactPersonSelect?: (selectedUserId: string) => void;

}

export interface LocationComplianceFormFieldProps {
    control: Control<LocationFormValues>;
    errors: FieldErrors<LocationFormValues>;
    fields: FieldArrayWithId<LocationFormValues, 'staffRatios', 'id'>[];
    append: UseFieldArrayAppend<LocationFormValues, 'staffRatios'>;
    remove: UseFieldArrayRemove;
    selectedQualification: Qualification[];
    setSelectedQualification: Dispatch<SetStateAction<Qualification[]>>;
    type?: string;
    allTrainingOptions?: { label: string; value: string }[];
    setValue?: (name: keyof LocationFormValues, value: any) => void;
    getValues?: (name?: keyof LocationFormValues) => any;
    trigger?: (name?: keyof LocationFormValues | (keyof LocationFormValues)[]) => Promise<boolean>;
    locationCapacityProps?: {
        inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
    };
}

export interface AddStaffRatioProps {
    control: Control<LocationFormValues>;
    errors: FieldErrors<LocationFormValues>;
    fields: FieldArrayWithId<LocationFormValues, 'staffRatios', 'id'>[];
    append: UseFieldArrayAppend<LocationFormValues, 'staffRatios'>;
    remove: UseFieldArrayRemove;
    trigger?: (name?: keyof LocationFormValues | (keyof LocationFormValues)[]) => Promise<boolean>;
}

export interface Qualification {
    reqQualification: string;
    id: number;
}

export interface QualificationComponentProps<T extends Record<string, any> = LocationFormValues> {
    anchorEl: HTMLElement | null;
    setAnchorEl: Dispatch<SetStateAction<HTMLElement | null>>;
    selectedQualification: Qualification[];
    setSelectedQualification: Dispatch<SetStateAction<Qualification[]>>;
    control?: Control<T>;
    setValue?: (name: keyof T, value: any) => void;
    getValues?: (name?: keyof T) => any;
    options?: { label: string; value: string }[];
}

export interface QualificationListingComponentProps {
    control: Control<LocationFormValues>;
    errors: FieldErrors<LocationFormValues>;
    selectedQualification: Qualification[];
}

export interface ControllerTextFieldProps<T extends Record<string, any> = LocationFormValues> {
    name: string;
    id?: string;
    type: string;
    color: 'primary' | 'secondary' | 'info' | 'success' | 'error' | 'warning';
    size: OverridableStringUnion<'small' | 'medium', TextFieldPropsSizeOverrides>;
    control: Control<T>;
    errors: FieldErrors<T>;
    placeholder?: string;
    maxLength?: number;
    labelId?: string;
    icon?: string | React.ReactNode;
}
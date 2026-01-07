import { Control, FieldArrayWithId, FieldErrors, UseFieldArrayAppend, UseFieldArrayRemove, UseFormTrigger } from "react-hook-form";
import { AreaFormValues } from "./validationSchema";
import { DrawerState } from "../type";
import { StaffOption, Location } from "@/hooks/type";

export interface AddAreaProps {
    openDrawer: boolean;
    setOpenDrawer: React.Dispatch<React.SetStateAction<DrawerState>>;
    selectedLocationId: any;
    setSelectedLocationId?: React.Dispatch<React.SetStateAction<any>>;
    allStaffOptions: StaffOption[];
    allLocation: Location[];
}

export interface AreaInformationProps {
    control: Control<AreaFormValues>;
    errors: FieldErrors<AreaFormValues>;
    allLocationsGroupOptions: { label: string; value: number }[];
    allStaffOptions: StaffOption[];
    allvalue: { tag: string; color: string }[];
    tagsError: string;
    color: string;
    areaColor: string;
    setAllvalue: React.Dispatch<React.SetStateAction<{ tag: string; color: string }[]>>;
    setColor: React.Dispatch<React.SetStateAction<string>>;
    handleRemove: (event: React.MouseEvent, index: number) => void;
    setTagsError: React.Dispatch<React.SetStateAction<string>>;
    setAreaColor: React.Dispatch<React.SetStateAction<string>>;
    onStaffChange?: (staffIds: number[]) => void; // Optional callback for staff changes
}

export interface AreaStaffingComplianceProps {
    control: Control<AreaFormValues>;
    errors: FieldErrors<AreaFormValues>;
    allTrainingOptions: { label: string; value: string }[];
    selectedQualification: {
        reqQualification: string;
        id: number;
    }[];
    setSelectedQualification: React.Dispatch<React.SetStateAction<{ reqQualification: string; id: number }[]>>;
    fields: FieldArrayWithId<AreaFormValues, 'staffRatio', 'id'>[];
    append: UseFieldArrayAppend<AreaFormValues, 'staffRatio'>;
    remove: UseFieldArrayRemove;
    setValue: (name: keyof AreaFormValues, value: any) => void;
    getValues: (name?: keyof AreaFormValues) => any;
    trigger: UseFormTrigger<AreaFormValues>;
}
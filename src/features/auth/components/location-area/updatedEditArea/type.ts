import { DrawerState } from "../type";

export interface EditAreaProps {
    openDrawer: boolean;
    setOpenDrawer: React.Dispatch<React.SetStateAction<DrawerState>>;
    selectedLocationId: any;
    selectedArea: any;
}

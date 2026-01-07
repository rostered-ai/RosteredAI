export interface FairWorkInstallDrawerProps {
    open: boolean;
    onClose: () => void;
    awardData: {
        awardName: string;
        awardCode: string;
    };
    getData?: boolean;
};

export interface FairWorkFormProps {
    open: boolean;
    onClose: () => void;
    awardData: {
        awardName: string;
        awardCode: string;
        industry: string;
    } | null;
};

export interface FairWorkFormValues {
    awardName: string;
    awardCode: string;
    awardLabel: string;
    awardDescription: string;
    industry: string;
    effectiveFrom: string;
    notes: string;
};

export interface ColumnDef {
    id: any;
    label: string;
    sortable?: boolean;
    customRender?: (row: any) => JSX.Element | string;
};

export interface FairWorkAward {
    id: string;
    awardName: string;
    awardCode: string;
    industry: string;
    lastUpdated: string;
};
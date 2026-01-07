export interface EmployementTypes {
  label: string;
  value: string;
}

export interface DepartmentRoles {
  label: string;
  value: string;
}

export interface DocusealFormBuilderProps {
  token: string;
  handleGetDocusealFields: (fields: any) => void;
  handleDocusealFields: (fields: any) => void;
}

export interface CommonFormFieldProps {
  employementTypes: EmployementTypes[];
  departmentRoles: DepartmentRoles[];
  selectedEmploymentTypesList: EmployementTypes[];
  selectedDepartmentRolesList: DepartmentRoles[];
  areas: any[];
  isPdf: boolean;
  fileName: string | null;
  handleFile: (file: any) => void;
  handleLocationArea: (list: any) => void;
  setSelectedEmploymentTypesList: (list: any) => void;
  setSelectedDepartmentRolesList: (list: any) => void;
}

export interface CommonContractDocumentFieldProps {
  dynamicFieldList: any[];
}

export interface UsedFieldTypes {
  title: string;
  icon: string;
  nameId: string;
  name: string;
  updatedName: string;
  required: boolean;
  pattern?: string;
}

export interface FieldTypeProps {
  title: string;
  type: string;
  count: number;
}

export interface InputFieldsProps {
  isPreview: boolean;
  usedFields: UsedFieldTypes[];
  insertInputField: (
    title: string,
    icon: string,
    field: FieldTypeProps,
    nameId: string,
    name: string,
    updatedName: string,
    required: boolean,
  ) => void;
}
export interface UsedFieldsProps {
  isPreview: boolean;
  usedFields: UsedFieldTypes[];
  deleteInputField: (nameId: string) => void;
  updateInputField: (nameId: string, value: string, required: boolean) => void;
  updateInputValidation: (
    nameId: string,
    validationName: string,
    pattern: string,
    name: string,
  ) => void;
}

export interface UsedFieldSettingsProps {
  title: string;
  id: string | undefined;
  open: boolean;
  anchorEl: HTMLButtonElement | null;
  required: boolean;
  pattern: string | undefined;
  handleClose: () => void;
  handleRequired: (isRequired: boolean) => void;
  handleValidation: (name: string, pattern: string) => void;
}

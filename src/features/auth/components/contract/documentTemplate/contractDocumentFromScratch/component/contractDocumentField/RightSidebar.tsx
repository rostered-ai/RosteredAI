import React, { useEffect, useState } from 'react';
import { Card, Tab } from '@mui/material';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import { styled } from '@mui/material/styles';
import DynamicFieldsImage from '@/assets/contract/dynamic-fields.svg';
import DynamicFields from './DynamicFields';
import InputFields from './InputFields';
import CustomFields from './CustomFields';
import UsedFields from './UsedFields';
import { FieldTypeProps, UsedFieldTypes } from '../../type';
import { ContractDocumentFormValues } from '../../validationSchema';
import { useFormContext } from 'react-hook-form';

interface RightSidebarProps {
  isPreview: boolean;
  insertField: (field: FieldTypeProps) => void;
  insertDynamicField: (field: string) => void;
  deleteInputField: (nameId: string) => void;
  updateInputFieldName: (
    nameId: string,
    value: string,
    required: boolean,
  ) => void;
  updateInputFieldValidation: (
    nameId: string,
    validationName: string,
    pattern: string,
    name: string,
  ) => void;
  dynamicFieldList: any[];
}

const RoundedTabList = styled(TabList)(({ theme }) => ({
  backgroundColor: '#ffffff',
  borderRadius: '20px',
  padding: '0',
  minHeight: '40px',
  width: 'max-content',
  border: '1px solid #DDF6FF',
  '& .MuiTab-root': {
    borderRadius: '20px',
    textTransform: 'none',
    minHeight: '40px',
    minWidth: '80px',
    lineHeight: '1',
    padding: '10px 17px',
    fontWeight: 400,
    color: '#7a7a7a',
    fontSize: '16px',
  },
  '& .Mui-selected': {
    backgroundColor: '#DDF6FF',
    color: '#01ADEF',
    fontWeight: 500,
  },
  '& .MuiTabs-indicator': {
    display: 'none',
  },
}));

const RightSidebar: React.FC<RightSidebarProps> = ({
  isPreview,
  insertField,
  insertDynamicField,
  deleteInputField,
  updateInputFieldName,
  updateInputFieldValidation,
  dynamicFieldList,
}) => {
  const { watch } = useFormContext<ContractDocumentFormValues>();
  const documentContent = watch('documentContent');

  const [contentTab, setContentTab] = useState(0);
  const [usedFields, setUsedFields] = useState<UsedFieldTypes[]>([]);

  useEffect(() => {
    if (!documentContent) return;

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = documentContent;

    const fields: UsedFieldTypes[] = [];

    for (const el of tempDiv.querySelectorAll('text-field')) {
      fields.push({
        icon: 'TextIcon',
        name: el.getAttribute('name') || '',
        nameId: el.getAttribute('id') || '',
        required: el.getAttribute('required') === 'true',
        pattern: el.getAttribute('pattern') || '',
        title: 'Text',
        updatedName: '',
      });
    }

    for (const el of tempDiv.querySelectorAll('signature-field')) {
      fields.push({
        icon: 'SignatureIcon',
        name: el.getAttribute('name') || '',
        nameId: el.getAttribute('id') || '',
        required: el.getAttribute('required') === 'true',
        title: 'Signature',
        updatedName: '',
      });
    }

    for (const el of tempDiv.querySelectorAll('date-field')) {
      fields.push({
        icon: 'DateIcon',
        name: el.getAttribute('name') || '',
        nameId: el.getAttribute('id') || '',
        required: el.getAttribute('required') === 'true',
        title: 'Date',
        updatedName: '',
      });
    }

    for (const el of tempDiv.querySelectorAll('checkbox-field')) {
      fields.push({
        icon: 'CheckBoxIcon',
        name: el.getAttribute('name') || '',
        nameId: el.getAttribute('id') || '',
        required: el.getAttribute('required') === 'true',
        title: 'Checkbox',
        updatedName: '',
      });
    }

    setUsedFields(fields);
  }, [documentContent]);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setContentTab(newValue);
  };

  const insertInputField = (
    title: string,
    icon: string,
    field: FieldTypeProps,
    nameId: string,
    name: string,
    updatedName: string,
    required: boolean,
  ) => {
    let obj = {
      title,
      icon,
      nameId,
      name,
      updatedName,
      required,
    };
    setUsedFields((prev) => [...prev, obj]);
    insertField(field);
  };

  const deleteUsedField = (nameId: string) => {
    setUsedFields((prev) => prev.filter((item) => item.nameId !== nameId));
    deleteInputField(nameId);
  };

  const updateInputField = (
    nameId: string,
    value: string,
    required: boolean,
  ) => {
    setUsedFields((prev) =>
      prev.map((item) =>
        item.nameId === nameId
          ? {
              ...item,
              updatedName: value === '' ? item.name : value,
              required: required ?? item.required,
            }
          : item,
      ),
    );
    updateInputFieldName(nameId, value, required);
  };

  const updateInputValidation = (
    nameId: string,
    validationName: string,
    pattern: string,
    name: string,
  ) => {
    updateInputFieldValidation(nameId, validationName, pattern, name);
  };

  return (
    <div className="contract-right-sidebar">
      <Card
        variant="outlined"
        sx={{
          '&.MuiCard-root': {
            borderRadius: '15px 15px 10px 10px',
          },
        }}
      >
        <TabContext value={contentTab}>
          <div className="contract-right-sidebar-tab">
            <RoundedTabList onChange={handleChange}>
              <Tab
                label="Dynamic Fields"
                icon={
                  <img
                    src={DynamicFieldsImage}
                    alt="dynamic icon"
                    style={{ width: 24, height: 24 }}
                  />
                }
                iconPosition="start"
                value={0}
              />
              <Tab label="Input Fields" value={1} />
            </RoundedTabList>
          </div>
          <TabPanel
            sx={{
              '&.MuiTabPanel-root': {
                padding: '15px',
              },
            }}
            value={0}
          >
            <DynamicFields
              isPreview={isPreview}
              insertDynamicField={insertDynamicField}
              dynamicFieldList={dynamicFieldList}
            />
          </TabPanel>
          <TabPanel
            sx={{
              '&.MuiTabPanel-root': {
                padding: '15px',
              },
            }}
            value={1}
          >
            <InputFields
              isPreview={isPreview}
              usedFields={usedFields}
              insertInputField={insertInputField}
            />
          </TabPanel>
        </TabContext>
      </Card>

      {contentTab === 0 && <CustomFields />}
      {contentTab === 1 && usedFields.length > 0 && (
        <UsedFields
          isPreview={isPreview}
          usedFields={usedFields}
          deleteInputField={deleteUsedField}
          updateInputField={updateInputField}
          updateInputValidation={updateInputValidation}
        />
      )}
    </div>
  );
};

export default RightSidebar;

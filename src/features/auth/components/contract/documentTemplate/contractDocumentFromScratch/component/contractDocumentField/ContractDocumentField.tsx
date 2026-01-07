import React, { useState, useRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Tab, Paper, Box, FormHelperText, Button } from '@mui/material';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import ReactQuill, { Quill } from 'react-quill';
import 'quill/dist/quill.snow.css';
import { styled } from '@mui/material/styles';
import RightSidebar from './RightSidebar';
import AlertMessage from '@/components/ui/alert/AlertMessage';
import { ContractDocumentFormValues } from '../../validationSchema';
import { CommonContractDocumentFieldProps, FieldTypeProps } from '../../type';
import { inlineQuillStyles } from '@/utils/contracts';
import { toast } from 'react-toastify';

const Parchment = Quill.import('parchment');
const StyleAttributor = (Parchment as any).Attributor.Style;

const AlignStyle = new StyleAttributor('align', 'text-align', {
  scope: (Parchment as any).Scope.BLOCK,
});
Quill.register(AlignStyle, true);

const InlineEmbed = Quill.import('blots/embed') as any;

function extractCommonAttributes(node: Element) {
  return {
    id: node.getAttribute('id'),
    name: node.getAttribute('name'),
    role: node.getAttribute('role'),
    required: node.getAttribute('required'),
  };
}

class BaseFieldBlot extends InlineEmbed {
  // Required by Quill’s type system
  public static readonly scope = Parchment.Scope.INLINE_BLOT;

  static createBase(
    node: HTMLElement,
    value: any,
    options?: { width?: string; height?: string },
  ) {
    let fieldName = value.id.replaceAll(/-\d+$/g, '-field');
    let roleName = value.role?.replaceAll(/\s+/g, '').toLowerCase();
    let className = 'ds-field' + ' ' + fieldName + ' ' + roleName;
    node.setAttribute('id', value.id || '');
    node.setAttribute('name', value.name || '');
    node.setAttribute('role', value.role || '');
    node.setAttribute('class', className);
    node.setAttribute('required', value.required || 'false');
    node.setAttribute('contenteditable', 'false');

    Object.assign(node.style, {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: options?.width || value.width || '200px',
      height: options?.height || value.height || '32px',
    });

    node.textContent = value.name || '';
    return node;
  }

  static extractAttributes(node: Element) {
    return extractCommonAttributes(node);
  }
}
class TextFieldBlot extends BaseFieldBlot {
  public static readonly blotName = 'text-field';
  public static readonly tagName = 'text-field';

  static create(value: any) {
    const node = super.create();

    // Call the base creation logic
    const createdNode = BaseFieldBlot.createBase(node, value);

    // Add pattern if provided
    if (value.pattern) {
      createdNode.setAttribute('pattern', value.pattern);
    }

    return createdNode;
  }

  static value(node: any) {
    return this.extractAttributes(node);
  }

  // Include pattern in extracted attributes
  static extractAttributes(node: Element) {
    return {
      ...extractCommonAttributes(node),
      pattern: node.getAttribute('pattern') || '',
    };
  }
}
Quill.register(TextFieldBlot);

class SignatureFieldBlot extends BaseFieldBlot {
  public static readonly blotName = 'signature-field';
  public static readonly tagName = 'signature-field';

  static create(value: any) {
    const node = super.create();
    return BaseFieldBlot.createBase(node, value, {
      width: '200px',
      height: '48px',
    });
  }

  static value(node: any) {
    return this.extractAttributes(node);
  }
}
Quill.register(SignatureFieldBlot);

class DateFieldBlot extends BaseFieldBlot {
  public static readonly blotName = 'date-field';
  public static readonly tagName = 'date-field';

  static create(value: any) {
    const node = super.create();
    return BaseFieldBlot.createBase(node, value);
  }

  static value(node: any) {
    return this.extractAttributes(node);
  }
}
Quill.register(DateFieldBlot);

class CheckboxFieldBlot extends BaseFieldBlot {
  public static readonly blotName = 'checkbox-field';
  public static readonly tagName = 'checkbox-field';

  static create(value: any) {
    const node = super.create();
    return BaseFieldBlot.createBase(node, value);
  }

  static value(node: any) {
    return this.extractAttributes(node);
  }
}
Quill.register(CheckboxFieldBlot);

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

const ContractDocumentField = ({
  dynamicFieldList,
}: CommonContractDocumentFieldProps) => {
  const {
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<ContractDocumentFormValues>();
  const [contentTab, setContentTab] = useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setContentTab(newValue);
  };

  const quillRef = useRef<ReactQuill | null>(null);

  const handleInsertField = (field: FieldTypeProps) => {
    const editor = quillRef.current?.getEditor();
    if (editor) {
      editor.focus();

      let range = editor.getSelection(true);

      if (!range) {
        range = { index: editor.getLength(), length: 0 };
      }

      const insertIndex = range.index;

      const fieldData = {
        id: `${field.type}-${field.count}`,
        name: `${field.title} ${field.count}`,
        role: 'Signer 1',
        required: 'true',
      };

      // Insert custom blot (ensure you registered it beforehand!)
      editor.insertEmbed(insertIndex, `${field.type}-field`, fieldData);

      // Move cursor after inserted field
      editor.setSelection(insertIndex + 2, 0);
    }
  };

  const insertDynamicField = (field: string) => {
    const editor = quillRef.current?.getEditor();
    if (editor) {
      editor.focus();
      const range = editor.getSelection();
      if (range) {
        // insert at cursor position
        editor.insertText(range.index, field);
        // move cursor after inserted text
        editor.setSelection(range.index + field.length, 0);
      } else {
        // if no selection, append at end
        editor.insertText(editor.getLength() - 1, field);
      }
    }
  };

  const deleteInputField = (nameId: string) => {
    setValue(
      'documentContent',
      deleteEscapedFieldById(getValues('documentContent'), nameId),
      { shouldValidate: true },
    );
  };

  const deleteEscapedFieldById = (html: string, nameId: string) => {
    const regex = new RegExp(
      `<(text-field|signature-field|date-field|checkbox-field)[^>]*id=['"]${nameId}['"][^>]*>.*?<\\/\\1>`,
      'gis',
    );

    return html.replace(regex, '');
  };

  const updateInputFieldName = (
    nameId: string,
    value: string,
    required: boolean,
  ) => {
    setValue(
      'documentContent',
      updateInputFieldNameById(
        getValues('documentContent'),
        nameId,
        value,
        required,
      ),
      { shouldValidate: true },
    );
  };

  const updateInputFieldNameById = (
    html: string,
    nameId: string,
    value: string,
    required: boolean,
  ) => {
    // Update name
    const regexName = new RegExp(
      `(id=["']${nameId}["'][^>]*?name=["'])([^"']*)(["'])`,
      'i',
    );
    let result = html.replace(regexName, `$1${value}$3`);

    // Update required
    const regexRequired = new RegExp(
      `(id=["']${nameId}["'][^>]*?required=["'])([^"']*)(["'])`,
      'i',
    );
    result = result.replace(regexRequired, `$1${required}$3`);

    return result;
  };

  const updateInputFieldValidation = (
    nameId: string,
    validationName: string,
    pattern: string,
    name: string,
  ) => {
    setValue(
      'documentContent',
      updateInputFieldValidationById(
        getValues('documentContent'),
        nameId,
        validationName,
        pattern,
      ),
      { shouldValidate: true },
    );
  };

  const updateInputFieldValidationById = (
    html: string,
    nameId: string,
    validationName: string,
    pattern: string,
  ) => {
    const regex = new RegExp(`<text-field([^>]*\\bid="${nameId}"[^>]*)>`, 'i');

    return html.replace(regex, (match, attrs) => {
      let newAttrs = attrs;

      if (pattern) {
        // Add or replace pattern attribute
        if (/pattern\s*=/.test(newAttrs)) {
          // Replace existing pattern value
          newAttrs = newAttrs.replace(
            /pattern\s*=\s*(['"]).*?\1/,
            'pattern="' + pattern + '"',
          );
        } else {
          // Append new pattern attribute
          newAttrs += ' pattern="' + pattern + '"';
        }
      } else {
        // Remove pattern attribute completely if pattern = null or empty
        newAttrs = newAttrs.replace(/\s*pattern\s*=\s*(['"]).*?\1/, '');
      }

      return '<text-field' + newAttrs + '>';
    });
  };

  const getDynamicFieldMap = (contractDynamicFieldResponses: any[]) => {
    const map: Record<string, string> = {};

    for (const response of contractDynamicFieldResponses) {
      for (const field of response.dynamicFields || []) {
        if (!field.isDelete) {
          map[field.fieldName] = field.fieldValue;
        }
      }
    }

    return map;
  };

  const replacePlaceholders = (
    html: string,
    fieldMap: Record<string, string>,
  ) => {
    let result = html;

    for (const key of Object.keys(fieldMap)) {
      const regex = new RegExp(key, 'g');
      result = result.replace(regex, fieldMap[key]);
    }

    return result;
  };

  const getPreview = () => {
    const fieldMap = getDynamicFieldMap(dynamicFieldList);

    const previewHtml = replacePlaceholders(
      getValues('documentContent'),
      fieldMap,
    );

    return inlineQuillStyles(previewHtml);
  };

  const findMissingPlaceholders = (html: string, apiResponse: any): string => {
    const matches = html.match(/{{(.*?)}}/g) || [];

    const placeholders = new Set(
      matches.map((m) =>
        m.replaceAll('{{', '').replaceAll('}}', '').trim().toLowerCase(),
      ),
    );

    const apiFieldNames = (apiResponse || []).flatMap(
      (section: any) =>
        section.dynamicFields?.map((f: any) =>
          f.fieldName
            .replaceAll('{{', '')
            .replaceAll('}}', '')
            .trim()
            .toLowerCase(),
        ) || [],
    );

    const apiFieldSet = new Set(apiFieldNames);

    const missing = Array.from(placeholders).filter((p) => !apiFieldSet.has(p));

    return missing.map((p) => `{{${p}}}`).join(', ');
  };

  const missingFields = findMissingPlaceholders(
    getValues('documentContent'),
    dynamicFieldList,
  );

  const handleHtmlImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const htmlText = await file.text();

      // Optionally sanitize HTML
      const cleanedHtml = htmlText.replaceAll(/<script.*?>.*?<\/script>/gi, '');

      // Insert into form
      setValue('documentContent', cleanedHtml, { shouldValidate: true });

      // Update Quill editor UI
      const editor = quillRef.current?.getEditor();
      if (editor) {
        editor.setContents([]);
        editor.clipboard.dangerouslyPasteHTML(cleanedHtml);
      }
    } catch (err) {
      toast.error('Failed to read HTML file');
      console.error('Failed to read HTML file:', err);
    }
  };

  return (
    <div className="flex h-full">
      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col contract-editor">
        <TabContext value={contentTab}>
          <div className="html-contract-tab">
            <RoundedTabList onChange={handleChange}>
              <Tab label="Editor" value={0} />
              <Tab label="Preview" value={1} />
            </RoundedTabList>
            <Button
              variant="outlined"
              component="label"
              disabled={contentTab === 1}
              sx={{
                fontFamily: 'DM Sans',
                fontSize: '16px',
                fontWeight: '400',
                color: '#01ADEF',
                border: '1px solid #DDF6FF',
                borderRadius: '20px',
                padding: '12px 20px',
                minWidth: '165px',
                lineHeight: 1,
                textTransform: 'capitalize',
              }}
            >
              <span>Import HTML File</span>
              <input
                type="file"
                accept=".html, text/html"
                hidden
                onChange={handleHtmlImport}
              />
            </Button>
          </div>

          <TabPanel
            sx={{
              '&.MuiTabPanel-root': {
                padding: '24px 24px 24px 0',
              },
            }}
            value={0}
          >
            <Controller
              name="documentContent"
              control={control}
              render={({ field }) => {
                let errorMessage =
                  typeof errors.documentContent?.message === 'string'
                    ? errors.documentContent.message
                    : '';

                return (
                  <div
                    className={`custom-quill-container quill-full-height ${errorMessage ? 'error' : ''}`}
                  >
                    <ReactQuill
                      ref={quillRef}
                      placeholder="Enter Contract Details"
                      theme="snow"
                      value={field.value || ''}
                      onChange={(value: string) => field.onChange(value)}
                      modules={{
                        toolbar: [
                          [{ header: [1, 2, 3, 4, 5, 6, false] }],
                          ['bold', 'italic', 'underline', 'strike'],
                          [
                            { align: '' },
                            { align: 'center' },
                            { align: 'right' },
                          ],
                          [{ list: 'ordered' }, { list: 'bullet' }],
                          ['link'],
                          [{ color: [] }],
                        ],
                      }}
                      formats={[
                        'header',
                        'bold',
                        'italic',
                        'underline',
                        'strike',
                        'align',
                        'blockquote',
                        'header',
                        'list',
                        'script',
                        'link',
                        'color',
                        'text-field',
                        'signature-field',
                        'date-field',
                        'checkbox-field',
                      ]}
                      className="mb-14 h-40 "
                    />
                  </div>
                );
              }}
            />
            {typeof errors.documentContent?.message === 'string' && (
              <FormHelperText error>
                {errors.documentContent.message}
              </FormHelperText>
            )}
          </TabPanel>

          <TabPanel
            sx={{
              '&.MuiTabPanel-root': {
                padding: '24px 24px 24px 0',
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: {
                  lg: 'calc(100vh - 220px)',
                  xs: 'calc(100vh - 195px)',
                },
                maxHeight: {
                  lg: 'calc(100vh - 220px)',
                  xs: 'calc(100vh - 195px)',
                },
              },
            }}
            value={1}
          >
            <Box sx={{ mb: 2 }}>
              <AlertMessage
                type="info"
                title="Preview Only"
                message="This preview uses example data. Recipients will see their own information."
              />
            </Box>

            {missingFields && (
              <Box sx={{ mb: 2 }}>
                <AlertMessage
                  type="warning"
                  title="Custom Fields"
                  message={missingFields}
                />
              </Box>
            )}

            <Paper
              elevation={4}
              sx={{
                borderRadius: '20px',
                padding: '30px',
                flex: 1,
                minHeight: 0,
                overflow: 'auto',
              }}
            >
              <div
                className="quill-preview max-w-none"
                dangerouslySetInnerHTML={{
                  __html: getPreview(),
                }}
              />
            </Paper>
          </TabPanel>
        </TabContext>
      </div>

      {/* Right Sidebar */}
      <RightSidebar
        isPreview={contentTab === 1}
        insertField={handleInsertField}
        insertDynamicField={insertDynamicField}
        deleteInputField={deleteInputField}
        updateInputFieldName={updateInputFieldName}
        updateInputFieldValidation={updateInputFieldValidation}
        dynamicFieldList={dynamicFieldList}
      />
    </div>
  );
};

export default ContractDocumentField;

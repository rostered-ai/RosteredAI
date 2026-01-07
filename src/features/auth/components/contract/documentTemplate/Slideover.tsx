/* eslint-disable */
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import { z } from 'zod';
import dayjs from 'dayjs';
import {
  Grid,
  Box,
  Typography,
  TextField,
  CircularProgress,
} from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import ControllerTextField from '../../location-area/updatedAddLocation/ControllerTextField';
import {
  ContractReviewPanelRef,
  SlideoverProps,
} from './types/SendContractPanelTypes';
import { postData } from '@/services/apiservices';
import DocusealBuilderLayout from '@/components/docuseal/DocusealBuilderLayout';
import classes from '../../tenant-components/TenantRegistrationMain.module.css';

const isEqual = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);

const generateDynamicSchema = (fields: string[]) => {
  const schemaShape: Record<string, any> = {};

  fields.forEach((field) => {
    if (/date/i.test(field)) {
      schemaShape[field] = z
        .custom<dayjs.Dayjs | null>(
          (val) => val !== null && val !== undefined,
          {
            message: `${field.replaceAll('_', ' ')} is required`,
          },
        )
        .refine((val) => dayjs(val).isValid(), {
          message: `${field.replaceAll('_', ' ')} must be a valid date`,
        });
    } else {
      schemaShape[field] = z
        .string({
          required_error: `${field.replaceAll('_', ' ')} is required`,
        })
        .min(1, `${field.replaceAll('_', ' ')} is required`);
    }
  });

  schemaShape['amendments'] = z.string().optional();

  return z.object(schemaShape);
};

const filterUnmatchedFields = (allFields: string[], existingGroups: any[]) => {
  const existingNames = new Set(
    existingGroups.flatMap((group) =>
      group.dynamicFields.map((f: any) =>
        f.fieldName?.replace(/\{\{|\}\}/g, '').trim(),
      ),
    ),
  );

  return allFields.filter((f) => !existingNames.has(f));
};

export const Slideover = forwardRef<ContractReviewPanelRef, SlideoverProps>(
  (
    {
      allSelectedContracts = [],
      allSelectedDocuments = [],
      currentIndex = 0,
      existingData = {},
      selectedContracts = [],
      selectedDocuments = [],
      selectedEmployee = '',
      setReviewData = () => {},
      reviewData = [],
      dynamicFieldData = [],
    },
    ref,
  ) => {
    const [dynamicFields, setDynamicFields] = useState<string[]>([]);
    const [contractTemplate, setContractTemplate] = useState<any[]>([]);
    const [documentTemplate, setDocumentTemplate] = useState<any[]>([]);
    const [pdfLoading, setPdfLoading] = useState(true);

    const combinedItems = [...allSelectedContracts, ...allSelectedDocuments];
    const currentItem = combinedItems[currentIndex] || null;

    const isDocument = useMemo(
      () =>
        allSelectedDocuments.some((doc) => doc.value === currentItem?.value),
      [currentItem?.value, allSelectedDocuments],
    );

    // Generate Zod schema dynamically
    const dynamicSchema = useMemo(
      () => generateDynamicSchema(dynamicFields),
      [dynamicFields],
    );

    const {
      control,
      handleSubmit,
      watch,
      reset,
      trigger,
      formState: { errors },
    } = useForm<any>({
      resolver: zodResolver(dynamicSchema),
      shouldUseNativeValidation: false,
      defaultValues: reviewData[currentIndex]?.data || existingData || {},
      mode: 'all',
    });

    const watchAllFields = watch();

    useEffect(() => {
      fetchContractTemplate();
    }, [selectedContracts, selectedDocuments]);

    const activeContractContent = useMemo(() => {
      return (
        contractTemplate?.[currentIndex]?.documentContent ||
        '<p>No contract template found.</p>'
      );
    }, [currentIndex, contractTemplate]);

    const fetchContractTemplate = async () => {
      try {
        const response: any = await postData(
          'staff',
          `/api/Contract/process-dynamic-fields`,
          {
            documentId: selectedDocuments.map((item: any) => item?.value),
            contractId: selectedContracts.map((item: any) => item?.value),
            userId: selectedEmployee,
          },
        );
        setContractTemplate(response.updatedContracts || []);
        setDocumentTemplate(response.updatedDocuments || []);
      } catch (error) {
        console.error('Error fetching contract template:', error);
      }
    };

    // Get correct active content
    const activeContent = useMemo(() => {
      if (isDocument) {
        return documentTemplate?.find((d: any) => d.id === currentItem?.value)
          ?.documentContent;
      }
      return contractTemplate?.find((c: any) => c.id === currentItem?.value)
        ?.documentContent;
    }, [isDocument, currentItem, documentTemplate, contractTemplate]);

    // Extract dynamic fields
    useEffect(() => {
      if (!activeContent) return;
      const matches = Array.from(
        activeContent.matchAll(/\{\{\s*([^}]+)\s*\}\}/g),
      ).map((m: any) => m[1].trim());
      const uniqueFields = Array.from(new Set(matches));
      const filtered = filterUnmatchedFields(uniqueFields, dynamicFieldData);
      setDynamicFields(filtered);
    }, [activeContent, dynamicFieldData, isDocument]);

    useEffect(() => {
      const savedData = reviewData[currentIndex]?.data || existingData || {};
      reset(savedData);
    }, [currentIndex]);

    useEffect(() => {
      const timeout = setTimeout(() => {
        const formValues = { ...watchAllFields };
        const prevData = reviewData[currentIndex]?.data || {};
        if (!isEqual(prevData, formValues)) {
          let filledContent = activeContent.replace(
            /\{\{\s*([^}]+)\s*\}\}/g,
            (match: any, p1: any) => {
              const value = formValues[p1];
              return dayjs.isDayjs(value)
                ? dayjs(value).format('DD-MM-YYYY')
                : value || '';
            },
          );
          const amendments = watchAllFields?.amendments?.trim();
          if (amendments) {
            filledContent += `<h4>Additional Amendments</h4><p>${amendments}</p>`;
          }
          console.log('filledContent', filledContent);
          setReviewData((prev) => {
            const updated = [...prev];
            updated[currentIndex] = {
              data: formValues,
              content: filledContent,
            };
            return updated;
          });
        }
      }, 400);
      return () => clearTimeout(timeout);
    }, [watchAllFields, activeContent, currentIndex]);

    const policyContent = useMemo(() => {
      let content = activeContent || '';
      Object.entries(watchAllFields).forEach(([key, value]) => {
        const displayValue = dayjs.isDayjs(value)
          ? dayjs(value).format('DD-MM-YYYY')
          : value || '';
        const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g');
        content = content.replace(regex, displayValue || `{{ ${key} }}`);
      });

      const amendments = watchAllFields?.amendments?.trim();
      if (amendments) {
        content += `<h4>Additional Amendments</h4><p>${amendments}</p>`;
      }

      return content;
    }, [watchAllFields, activeContent]);

    useImperativeHandle(ref, () => ({
      validate: async () => await trigger(),
      submit: () => handleSubmit(onSubmit)(),
      getValues: () => {
        const data = watchAllFields;
        let content = activeContent?.replace(
          /\{\{\s*([^}]+)\s*\}\}/g,
          (match: any, p1: any) => {
            const value = data[p1] ?? '';
            return dayjs.isDayjs(value)
              ? dayjs(value).format('DD-MM-YYYY')
              : value;
          },
        );

        const amendments = watchAllFields?.amendments?.trim();
        if (amendments) {
          content += `<h4>Additional Amendments</h4><p>${amendments}</p>`;
        }
        return { data, content };
      },
    }));

    const onSubmit = (data: any) => {
      const filledContent = (activeContent || '').replace(
        /\{\{\s*([^}]+)\s*\}\}/g,
        (match: any, p1: any) => {
          const value = data[p1] ?? '';
          return dayjs.isDayjs(value)
            ? dayjs(value).format('DD-MM-YYYY')
            : value;
        },
      );
      return { data, content: filledContent };
    };

    const activePdfToken =
      (isDocument
        ? documentTemplate?.find((d) => d.id === currentItem?.value)?.pdfToken
        : contractTemplate?.find((c) => c.id === currentItem?.value)
            ?.pdfToken) || '';

    const templateType = isDocument ? 'Document Name : ' : 'Contract Name : ';

    const templateName =
      (isDocument
        ? documentTemplate?.find((d) => d.id === currentItem?.value)
            ?.templateName
        : contractTemplate?.find((c) => c.id === currentItem?.value)
            ?.templateName) || '';

    useEffect(() => {
      setPdfLoading(true);
      setTimeout(() => setPdfLoading(false), 1000);
    }, [activePdfToken]);

    return (
      <Box
        sx={{
          width: '100%',
          borderRadius: '8px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {pdfLoading ? (
          <Grid container alignItems="flex-start">
            <Grid
              item
              xs={12}
              lg={12}
              sx={{
                p: '24px !important',
                pt: 0,
              }}
            >
              <CircularProgress className={classes.circularProgress} />
            </Grid>
          </Grid>
        ) : activePdfToken ? (
          <Grid container alignItems="flex-start">
            <Grid
              item
              xs={12}
              lg={12}
              sx={{
                p: '12px !important',
                pt: 0,
                bgcolor: 'white',
              }}
            >
              <Typography
                sx={{
                  fontFamily: 'DM Sans',
                  color: '#222222',
                  paddingLeft: '12px',
                }}
                variant="subtitle1"
                fontWeight="bold"
                gutterBottom
              >
                {templateType}
                {templateName}
              </Typography>
              <DocusealBuilderLayout
                token={activePdfToken}
                previewMode={true}
              />
            </Grid>
          </Grid>
        ) : (
          <Grid container alignItems="flex-start">
            {/* LEFT: Template Preview */}
            <Grid
              item
              xs={12}
              lg={7}
              sx={{
                p: '24px !important',
                pt: 0,
                borderRight: { lg: '2px solid #e7e7e7' },
                bgcolor: 'white',
                overflowY: 'auto',
                height: '80vh',
              }}
            >
              <Typography
                sx={{
                  fontFamily: 'DM Sans',
                  color: '#222222',
                }}
                variant="subtitle1"
                fontWeight="bold"
                gutterBottom
              >
                {templateType}
                {templateName}
              </Typography>
              <Box
                sx={{
                  // === Base text styles ===
                  fontFamily: (theme) => theme.typography.fontFamily,
                  color: (theme) => theme.palette.text.primary,
                  lineHeight: 1.6,
                  // === Paragraphs ===
                  '& p': {
                    fontSize: '0.95rem',
                    marginBottom: '0.75rem',
                  },

                  // === Headings ===
                  '& h1': {
                    fontSize: '2rem',
                    fontWeight: 700,
                    marginTop: '1.2rem',
                    marginBottom: '0.6rem',
                  },
                  '& h2': {
                    fontSize: '1.6rem',
                    fontWeight: 600,
                    marginTop: '1rem',
                    marginBottom: '0.5rem',
                  },
                  '& h3': {
                    fontSize: '1.4rem',
                    fontWeight: 600,
                    marginTop: '0.9rem',
                    marginBottom: '0.5rem',
                  },
                  '& h4': {
                    fontSize: '1.2rem',
                    fontWeight: 500,
                    marginTop: '0.8rem',
                    marginBottom: '0.4rem',
                  },
                  '& h5': {
                    fontSize: '1rem',
                    fontWeight: 500,
                    marginTop: '0.7rem',
                    marginBottom: '0.4rem',
                  },
                  '& h6': {
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    marginTop: '0.6rem',
                    marginBottom: '0.3rem',
                  },

                  // === Lists ===
                  '& ul, & ol': {
                    pl: 3,
                    mb: 2,
                  },
                  '& ul': { listStyleType: 'disc' },
                  '& ol': { listStyleType: 'decimal' },
                  '& li': {
                    marginBottom: '0.3rem',
                    fontSize: '0.95rem',
                  },

                  // === Links ===
                  '& a': {
                    color: (theme) => theme.palette.primary.main,
                    textDecoration: 'underline',
                    '&:hover': {
                      textDecoration: 'none',
                    },
                  },

                  // === Text styles (bold, italic, underline) ===
                  '& strong': { fontWeight: 600 },
                  '& em': { fontStyle: 'italic' },
                  '& u': { textDecoration: 'underline' },

                  // === Alignment (ReactQuill supports alignment classes) ===
                  '& .ql-align-center': { textAlign: 'center' },
                  '& .ql-align-right': { textAlign: 'right' },
                  '& .ql-align-justify': { textAlign: 'justify' },

                  // === Code or preformatted text ===
                  '& code': {
                    fontFamily: 'monospace',
                    backgroundColor: (theme) => theme.palette.action.hover,
                    borderRadius: '4px',
                    padding: '2px 4px',
                    fontSize: '0.9rem',
                  },

                  '& pre': {
                    fontFamily: 'monospace',
                    backgroundColor: (theme) => theme.palette.action.hover,
                    padding: '8px',
                    borderRadius: '6px',
                    overflowX: 'auto',
                    fontSize: '0.9rem',
                  },

                  // === Blockquotes ===
                  '& blockquote': {
                    borderLeft: '4px solid',
                    borderColor: (theme) => theme.palette.divider,
                    pl: 2,
                    color: (theme) => theme.palette.text.secondary,
                    fontStyle: 'italic',
                    marginBottom: '1rem',
                  },
                }}
                dangerouslySetInnerHTML={{ __html: policyContent }}
              />
            </Grid>

            {/* RIGHT: Dynamic Field Form */}
            <Grid
              item
              xs={12}
              lg={5}
              sx={{
                p: { xs: 2, sm: 3, md: 3, lg: 3 },
                pt:
                  dynamicFields.length > 0
                    ? '24px !important'
                    : '0px !important',
                bgcolor: '#f4fcff',
                overflowY: 'auto',
              }}
            >
              {dynamicFields.length !== 0 && (
                <Typography
                  sx={{ fontFamily: 'DM Sans', color: '#222222' }}
                  variant="subtitle1"
                  fontWeight="bold"
                  gutterBottom
                >
                  Fill some dynamic fields
                </Typography>
              )}

              <form onSubmit={handleSubmit(onSubmit)}>
                {dynamicFields.length > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                      p: 2,
                      bgcolor: 'white',
                      borderRadius: 2,
                      border: '1px solid #ddd',
                    }}
                  >
                    {dynamicFields.length > 0 &&
                      dynamicFields?.map((fieldName) => {
                        const isDateField = /date/i.test(fieldName); // detect if field is a date type
                        return (
                          <div className="form-group w-full" key={fieldName}>
                            <label
                              className="form-label"
                              style={{ color: '#222222' }}
                            >
                              {`{{ ${fieldName} }}`}
                              <span style={{ color: 'red' }}>*</span>
                            </label>

                            {isDateField ? (
                              // 🗓️ Date field
                              <Controller
                                name={fieldName}
                                control={control}
                                render={({ field }) => {
                                  const fieldError = (
                                    errors as Record<string, any>
                                  )[fieldName];
                                  return (
                                    <LocalizationProvider
                                      dateAdapter={AdapterDayjs}
                                    >
                                      <DatePicker
                                        format="DD-MM-YYYY"
                                        value={
                                          field.value
                                            ? dayjs(field.value)
                                            : null
                                        }
                                        onChange={(newValue) =>
                                          field.onChange(newValue)
                                        }
                                        slotProps={{
                                          textField: {
                                            error: !!fieldError,
                                            helperText:
                                              fieldError?.message || '',
                                            size: 'small',
                                            fullWidth: true,
                                          },
                                        }}
                                      />
                                    </LocalizationProvider>
                                  );
                                }}
                              />
                            ) : (
                              // 🔤 Text field
                              <ControllerTextField
                                name={fieldName}
                                id={`text-${fieldName}`}
                                type="text"
                                color="info"
                                size="small"
                                placeholder={`Enter ${fieldName.replaceAll('_', ' ')}`}
                                control={control}
                                errors={errors}
                                maxLength={100}
                                onKeyDown={(e) => {
                                  if (['<', '>'].includes(e.key))
                                    e.preventDefault();
                                }}
                              />
                            )}
                          </div>
                        );
                      })}
                  </Box>
                )}

                <Box sx={{ mt: 3 }}>
                  <Typography
                    sx={{ fontFamily: 'DM Sans', color: '#222222' }}
                    variant="subtitle1"
                    fontWeight="bold"
                    gutterBottom
                  >
                    Additional Amendments
                  </Typography>
                  <div className="form-group w-full">
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        p: 2,
                        bgcolor: 'white',
                        borderRadius: 2,
                        border: '1px solid #ddd',
                      }}
                    >
                      <Controller
                        name="amendments"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            placeholder="Enter Amendments"
                            multiline
                            minRows={2}
                            fullWidth
                            sx={{ p: 1 }}
                          />
                        )}
                      />
                    </Box>
                  </div>
                </Box>
              </form>
            </Grid>
          </Grid>
        )}
      </Box>
    );
  },
);

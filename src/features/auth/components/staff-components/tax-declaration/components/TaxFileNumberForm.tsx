import { useEffect, useState } from 'react';
import {
  Box,
  Grid2 as Grid,
  Typography,
  Radio,
  RadioGroup,
  FormControlLabel,
  Checkbox,
  FormHelperText,
  TextField,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { tfnSchema, TfnValues } from '../schemas/tfnSchema';
import { Spinner } from '@/components/ui/spinner';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import InformationTooltipIcon from '../../../location-area/updatedAddLocation/InformationTooltipIcon';
import InformationMessage from './InformationMessage';
import { useNavigate } from 'react-router-dom';
import { addUpdateTax, getCountryList } from '../api/taxFile_api';
import { getUserOrStaffAI } from '@/lib/auth';
import { useStaff } from '../../reuseablestores';
import { toast } from 'react-toastify';

const UNCHECKED_CHECKBOX_ICON = `${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`;
const CHECKED_CHECKBOX_ICON = `${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`;
const DEFAULT_AUSTRALIA_COUNTRY = 'b4616fa1-7665-45a3-9285-ec3b2154d32e';

const CheckboxIcon = ({ checked = false }: { checked?: boolean }) => (
  <img
    src={checked ? CHECKED_CHECKBOX_ICON : UNCHECKED_CHECKBOX_ICON}
    alt={checked ? 'checked' : 'unchecked'}
  />
);

type Props = {
  readonly open?: boolean;
  readonly taxFileData?: Partial<TfnValues> | null;
  readonly onSubmit?: (payload: TfnValues) => void;
  readonly handleBack?: () => void;
  readonly isStaff?: boolean;
};

export default function TaxFileNumberForm({
  taxFileData,
  handleBack,
  isStaff = false,
}: Props) {
  const navigate = useNavigate();
  const user = getUserOrStaffAI();
  const { staffDetails }: any = useStaff();

  const [countries, setCountries] = useState<
    Array<{ label: string; value: string }>
  >([]);
  const [loading, setLoading] = useState(false);

  const isTenant = !isStaff;

  const {
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TfnValues>({
    resolver: zodResolver(tfnSchema),
    mode: 'onBlur',
    defaultValues: {
      tfnNumber: '',
      noTfn: false,
      missingReason: null,
      payBasis: 'Full Time',
      residencyStatus: 'Australian',
      incomeType: 'Salary',
      homeCountry: DEFAULT_AUSTRALIA_COUNTRY,
      claimTaxFreeThreshold: true,
      claimZoneOrCarerOffset: false,
      hasPreviousFamilyName: false,
      hasHelpOrStudyLoan: false,
      hasFinancialSupplementDebt: false,
      previousFamilyName: '',
      ...(isStaff && { confirmInfo: false }),

      ...(isTenant && {
        tenentClaimZoneOrCarerOffset: null,
        tenentClaimTaxFreeThreshold: null,
        tenentHasHelpOrStudyLoan: null,
      }),

      ...taxFileData,
    },
  });

  useEffect(() => {
    if (taxFileData) {
      reset({ ...taxFileData });
    }
  }, [taxFileData, reset]);

  const fetchCountries = async () => {
    try {
      const response: any = await getCountryList();
      if (response?.length) {
        const countryOptions: Array<{ label: string; value: string }> =
          response?.map(({ name, tblLookUpId }: any) => ({
            label: name,
            value: tblLookUpId,
          })) ?? [{ label: '', value: '' }];
        setCountries(countryOptions);
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
      toast.error('Something Went Wrong!');
    }
  };

  // watchers
  const watchNoTfn = watch('noTfn');
  const watchResidency = watch('residencyStatus');
  const watchIncomeType = watch('incomeType');
  const watchClaimTaxFree = watch('claimTaxFreeThreshold');
  const watchHasPreviousFamilyName = watch('hasPreviousFamilyName');

  const onFormSubmit = async (values: TfnValues) => {
    if (values.noTfn && !values.missingReason) {
      values.missingReason = 'applied';
    }

    const payload: TfnValues = {
      ...values,
      tblTenantId: user?.tenantId,
      tblStaffId: user?.staffId || staffDetails?.tblStaffId,
    };

    setLoading(true);
    await addUpdateTax(payload);
    setLoading(false);
    navigate('/app/staff-registration');
  };

  useEffect(() => {
    if (watchIncomeType === 'Holiday' || !countries.length) {
      fetchCountries();
    }
    if (watchNoTfn) {
      setValue('tfnNumber', '');
    }
  }, [watchIncomeType, watchNoTfn]);

  const renderCountry = () => {
    const hasCountries = countries.length > 0;
    return (
      <div className="form-group">
        <Typography fontWeight={500} mb="20px" fontSize={20}>
          Home Country
        </Typography>

        {hasCountries ? (
          <Controller
            control={control}
            name="homeCountry"
            render={({ field }) => (
              <SearchableSelect
                name="homeCountry"
                error={!!errors.homeCountry}
                options={countries}
                value={field.value ?? null}
                onChange={(v: any) => field.onChange(v)}
                placeholder="Please Select your country of origin"
                searchConfig={{ placeholder: 'Search Country' }}
              />
            )}
          />
        ) : (
          <Spinner />
        )}

        {errors?.homeCountry && (
          <FormHelperText error sx={{ color: '#d32f2f' }}>
            {errors.homeCountry.message}
          </FormHelperText>
        )}
      </div>
    );
  };

  let submitLabel: React.ReactNode;

  if (isSubmitting) {
    submitLabel = <Spinner />;
  } else if (taxFileData) {
    submitLabel = 'Update';
  } else {
    submitLabel = 'Add';
  }

  return (
    <Box sx={{ px: 3, pt: '10px', maxWidth: 820 }}>
      <div className="form-container has-sticky-btn">
        <div className="inner-form-section">
          <form onSubmit={handleSubmit(onFormSubmit)}>
            <Grid container spacing={3}>
              {/* TFN input */}
              <Grid size={{ xs: 12 }}>
                <div className="form-group !mb-0">
                  <InformationTooltipIcon
                    labelName="Enter your Tax File Number (TFN)"
                    isRequired={false}
                  />
                  <Controller
                    control={control}
                    name="tfnNumber"
                    render={({ field }) => (
                      <TextField
                        id="tfnNumber"
                        type="text"
                        color="info"
                        size="small"
                        disabled={watchNoTfn}
                        placeholder="Enter TFN Number"
                        fullWidth
                        {...field}
                        error={!!errors.tfnNumber}
                        helperText={errors.tfnNumber?.message}
                      />
                    )}
                  />
                </div>
              </Grid>

              {/* No TFN checkbox */}
              <Grid size={{ xs: 12 }}>
                <div className="form-check">
                  <Controller
                    control={control}
                    name="noTfn"
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={!!field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            icon={<CheckboxIcon />}
                            checkedIcon={<CheckboxIcon checked />}
                          />
                        }
                        label="I do not have a Tax File Number"
                      />
                    )}
                  />
                </div>
              </Grid>

              {/* Reason for missing TFN */}
              {watchNoTfn && (
                <Grid size={{ xs: 12 }}>
                  <Typography fontWeight={600} mb="20px" fontSize={20}>
                    Reason for missing TFN
                  </Typography>

                  <Controller
                    control={control}
                    name="missingReason"
                    render={({ field }) => (
                      <RadioGroup
                        value={field.value ?? 'applied'}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        <FormControlLabel
                          value="applied"
                          control={<Radio />}
                          label="I've applied for a TFN"
                        />
                        <FormControlLabel
                          value="under18"
                          control={<Radio />}
                          label="I'm under 18 and don't earn enough to pay tax"
                        />
                        <FormControlLabel
                          value="pension"
                          control={<Radio />}
                          label="I'm on a pension/benefit/allowance"
                        />
                        <FormControlLabel
                          value="refused"
                          control={<Radio />}
                          label="I don't want to provide my TFN"
                        />
                      </RadioGroup>
                    )}
                  />
                </Grid>
              )}

              {/* Pay basis */}
              <Grid size={{ xs: 12 }}>
                <Typography fontWeight={600} mb="20px" fontSize={20}>
                  Pay basis
                </Typography>
                <Controller
                  control={control}
                  name="payBasis"
                  render={({ field }) => (
                    <RadioGroup
                      row
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                    >
                      <FormControlLabel
                        value="Full Time"
                        control={<Radio />}
                        label="Full Time"
                        className="block w-full"
                      />
                      <FormControlLabel
                        value="Part Time"
                        control={<Radio />}
                        label="Part Time"
                        className="block w-full"
                      />
                      <FormControlLabel
                        value="Casual"
                        control={<Radio />}
                        label="Casual"
                      />
                    </RadioGroup>
                  )}
                />
              </Grid>

              {/* Residency status */}
              <Grid size={{ xs: 12 }}>
                <Typography fontWeight={600} mb="20px" fontSize={20}>
                  Residency status
                </Typography>
                <Controller
                  control={control}
                  name="residencyStatus"
                  render={({ field }) => (
                    <RadioGroup
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                    >
                      <FormControlLabel
                        value="Australian"
                        control={<Radio />}
                        label="Australian resident for tax purposes"
                      />
                      <FormControlLabel
                        value="Foreign"
                        control={<Radio />}
                        label="Foreign resident for tax purposes"
                      />
                    </RadioGroup>
                  )}
                />
              </Grid>

              {watchResidency === 'Foreign' && (
                <Grid size={{ xs: 12 }}>
                  <InformationMessage
                    link={{ href: '#', label: 'More Info (ATO Website)' }}
                  >
                    Even if you're not an Australian citizen you may be an
                    Australian resident for tax purposes. If you're unsure,
                    check with the ATO.
                  </InformationMessage>
                </Grid>
              )}

              {/* Income type */}
              <Grid size={{ xs: 12 }}>
                <Typography fontWeight={600} mb="20px" fontSize={20}>
                  Income type
                </Typography>
                <Controller
                  control={control}
                  name="incomeType"
                  render={({ field }) => (
                    <RadioGroup
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                    >
                      <FormControlLabel
                        value="Salary"
                        control={<Radio />}
                        label="Salary and wages"
                      />
                      <FormControlLabel
                        value="Holiday"
                        control={<Radio />}
                        label="Working holiday maker"
                      />
                      <FormControlLabel
                        value="Closely"
                        control={<Radio />}
                        label="Closely held payee"
                      />
                    </RadioGroup>
                  )}
                />
              </Grid>

              {watchIncomeType === 'Holiday' && (
                <Grid size={{ xs: 12 }}>{renderCountry()}</Grid>
              )}
              {(watchIncomeType === 'Closely' ||
                watchIncomeType === 'Salary') && (
                <Grid size={{ xs: 12 }}>
                  <Typography
                    sx={{
                      fontFamily: 'DM Sans',
                      fontSize: '16px',
                      fontWeight: '600',
                      marginBottom: '20px',
                    }}
                  >
                    Employment Type
                  </Typography>
                  <Controller
                    control={control}
                    name="employmentType"
                    render={({ field }) => (
                      <RadioGroup
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        <FormControlLabel
                          value="Employee"
                          control={<Radio />}
                          label="Employee"
                        />
                      </RadioGroup>
                    )}
                  />
                </Grid>
              )}

              {/* Claim tax-free threshold checkbox */}
              <Grid size={{ xs: 12 }}>
                <Typography
                  sx={{
                    fontFamily: 'DM Sans',
                    fontSize: '20px',
                    fontWeight: '600',
                    marginBottom: '20px',
                  }}
                >
                  {isStaff
                    ? 'Additional Information'
                    : 'Tax Additional Information'}
                </Typography>
                <div className="form-check">
                  <Controller
                    control={control}
                    name="claimTaxFreeThreshold"
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={!!field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            icon={<CheckboxIcon />}
                            checkedIcon={<CheckboxIcon checked />}
                          />
                        }
                        label="I want to claim the tax-free threshold"
                      />
                    )}
                  />
                </div>
              </Grid>

              {!watchClaimTaxFree && (
                <Grid size={{ xs: 12 }}>
                  <InformationMessage
                    link={{ href: '#', label: 'More Info (ATO Website)' }}
                  >
                    Claim the tax-free threshold if you are not currently
                    claiming the tax-free threshold from another payer or your
                    total income from all sources will be less than the tax-free
                    threshold.
                  </InformationMessage>
                </Grid>
              )}

              {/* Zone/Carer offset checkbox */}
              <Grid size={{ xs: 12 }}>
                <div className="form-check">
                  <Controller
                    control={control}
                    name="claimZoneOrCarerOffset"
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={!!field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            icon={<CheckboxIcon />}
                            checkedIcon={<CheckboxIcon checked />}
                          />
                        }
                        label="I want to claim a zone, overseas forces or invalid and invalid carer tax offset"
                      />
                    )}
                  />
                </div>
              </Grid>

              {/* HELP / SSL / TSL debt */}
              <Grid size={{ xs: 12 }}>
                <div className="form-check">
                  <Controller
                    control={control}
                    name="hasHelpOrStudyLoan"
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={!!field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            icon={<CheckboxIcon />}
                            checkedIcon={<CheckboxIcon checked />}
                          />
                        }
                        label="I have a Higher Education Loan Program (HELP), Student Startup Loan (SSL) or Trade Support Loan (TSL) debt"
                      />
                    )}
                  />
                </div>
              </Grid>

              {/* Financial supplement debt */}
              <Grid size={{ xs: 12 }}>
                <div className="form-check">
                  <Controller
                    control={control}
                    name="hasFinancialSupplementDebt"
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={!!field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            icon={<CheckboxIcon />}
                            checkedIcon={<CheckboxIcon checked />}
                          />
                        }
                        label="I have a Financial Supplement debt"
                      />
                    )}
                  />
                </div>
              </Grid>

              {/* Previous family name */}
              <Grid size={{ xs: 12 }}>
                <div className="form-check">
                  <Controller
                    control={control}
                    name="hasPreviousFamilyName"
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={!!field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            icon={<CheckboxIcon />}
                            checkedIcon={<CheckboxIcon checked />}
                          />
                        }
                        label="I have a previous family name"
                      />
                    )}
                  />
                </div>
              </Grid>

              {watchHasPreviousFamilyName && (
                <Grid size={{ xs: 12 }}>
                  <div className="form-group !mb-0">
                    <InformationTooltipIcon
                      labelName="Previous Family Name"
                      isRequired={false}
                    />
                    <Controller
                      control={control}
                      name="previousFamilyName"
                      render={({ field }) => (
                        <TextField
                          id="previousFamilyName"
                          type="text"
                          color="info"
                          size="small"
                          placeholder="Enter your previous family name"
                          fullWidth
                          {...field}
                          error={!!errors.previousFamilyName}
                          helperText={errors.previousFamilyName?.message}
                        />
                      )}
                    />
                  </div>
                </Grid>
              )}
              {/* Confirm info */}
              {isStaff && (
                <Grid size={{ xs: 12 }}>
                  <div className="form-check">
                    <Controller
                      control={control}
                      name="confirmInfo"
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={!!field.value}
                              onChange={(e) => field.onChange(e.target.checked)}
                              icon={<CheckboxIcon />}
                              checkedIcon={<CheckboxIcon checked />}
                            />
                          }
                          label="I declare that the information I have given is true and correct."
                        />
                      )}
                    />
                  </div>
                  {errors.confirmInfo && (
                    <FormHelperText error>
                      {String(errors.confirmInfo?.message)}
                    </FormHelperText>
                  )}
                </Grid>
              )}

              {/* Additional Information for Tenent Admin Only */}
              {!isStaff && (
                <Grid size={{ xs: 12 }}>
                  <Typography
                    sx={{
                      fontFamily: 'DM Sans',
                      fontSize: '20px',
                      fontWeight: '600',
                      marginBottom: '20px',
                    }}
                  >
                    Additional Information
                  </Typography>
                  <Grid size={{ xs: 12 }} mb="20px">
                    <Typography
                      sx={{
                        fontFamily: 'DM Sans',
                        fontSize: '16px',
                        fontWeight: '600',
                        marginBottom: '15px',
                      }}
                    >
                      Does this employee claim a zone, overseas forces or
                      invalid carer tax offset from this employer?
                    </Typography>

                    <Controller
                      control={control}
                      name="tenentClaimZoneOrCarerOffset"
                      render={({ field }) => (
                        <RadioGroup
                          value={field.value ?? null}
                          onChange={(e) =>
                            field.onChange(e.target.value === 'true')
                          }
                          sx={{
                            flexDirection: { xs: 'column', md: 'row' },
                            gap: { xs: 0, md: 5 },
                          }}
                        >
                          <FormControlLabel
                            value="true"
                            control={<Radio />}
                            label="Yes, claim it"
                          />
                          <FormControlLabel
                            value="false"
                            control={<Radio />}
                            sx={{
                              margin: { md: '0px !important' },
                            }}
                            label="No, don't claim it"
                          />
                        </RadioGroup>
                      )}
                    />
                  </Grid>

                  <Grid size={{ xs: 12 }} mb="20px">
                    <Typography
                      sx={{
                        fontFamily: 'DM Sans',
                        fontSize: '16px',
                        fontWeight: '600',
                        marginBottom: '15px',
                      }}
                    >
                      Does this employee claim the tax free threshold from this
                      employer?
                    </Typography>

                    <Controller
                      control={control}
                      name="tenentClaimTaxFreeThreshold"
                      render={({ field }) => (
                        <RadioGroup
                          value={field.value ?? null}
                          onChange={(e) =>
                            field.onChange(e.target.value === 'true')
                          }
                          sx={{
                            flexDirection: { xs: 'column', md: 'row' },
                            gap: { xs: 0, md: 5 },
                          }}
                        >
                          <FormControlLabel
                            value="true"
                            control={<Radio />}
                            label="Yes, claim it"
                          />

                          <FormControlLabel
                            value="false"
                            sx={{
                              margin: { md: '0px !important' },
                            }}
                            control={<Radio />}
                            label="No, don't claim it"
                          />
                        </RadioGroup>
                      )}
                    />
                  </Grid>

                  <Grid size={{ xs: 12 }} mb="20px">
                    <Typography
                      sx={{
                        fontFamily: 'DM Sans',
                        fontSize: '16px',
                        fontWeight: '600',
                        marginBottom: '15px',
                      }}
                    >
                      Does this employee have a Higher Education Loan Program
                      (HELP), Student Startup Loan (SSL), Trade Support Loan
                      (TSL) debt?
                    </Typography>

                    <Controller
                      control={control}
                      name="tenentHasHelpOrStudyLoan"
                      render={({ field }) => (
                        <RadioGroup
                          value={field.value ?? null}
                          onChange={(e) =>
                            field.onChange(e.target.value === 'true')
                          }
                          sx={{
                            flexDirection: { xs: 'column', md: 'row' },
                            gap: { xs: 0, md: 5 },
                          }}
                        >
                          <FormControlLabel
                            value="true"
                            control={<Radio />}
                            label="Yes, they have this debt"
                          />

                          <FormControlLabel
                            value="false"
                            sx={{
                              margin: { md: '0px !important' },
                            }}
                            control={<Radio />}
                            label="No, they don't have this debt"
                          />
                        </RadioGroup>
                      )}
                    />
                  </Grid>
                </Grid>
              )}
            </Grid>
          </form>
          {/* Buttons */}
          <Grid>
            <div className="btn-column device-sticky-btn mt-3">
              <div className="btn-container btn-gap flex">
                <button
                  className="btn btn-dark xl:max-w-[116px]"
                  onClick={() => {
                    reset(taxFileData ?? {});
                    handleBack?.();
                  }}
                  disabled={isSubmitting || loading}
                >
                  Back
                </button>
                <button
                  className="btn btn-primary xl:max-w-[116px]"
                  disabled={isSubmitting || loading}
                  type="submit"
                  onClick={handleSubmit(onFormSubmit)}
                >
                  {submitLabel}
                </button>
              </div>
            </div>
          </Grid>
        </div>
      </div>
    </Box>
  );
}

import InformationTooltipIcon from './InformationTooltipIcon';
import { CommonFormFieldProps } from './type';
import { Grid } from '@mui/material';
import { FieldLimits } from '@/constants/fieldLimits';
import ControllerTextField from './ControllerTextField';
import userLogo from '../../../../../assets/userLogo.svg';
import IconEmail from '../../../../../assets/IconEmail.svg';
import contactPersonPhoneIcon from '../../../../../assets/contactphoneIcon.svg';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import { Controller } from 'react-hook-form';
import MultiSelectWithSearch from '@/components/ui/MultiSelectDropdown/MultiSelectWithSearch';

const ContactPersonField = ({
  errors,
  control,
  contactPersonOption = [],
  onContactPersonSelect,
}: CommonFormFieldProps) => {
  console.log('errors3');
  return (
    <>
      <h5 className="inner-form-title" style={{ color: '#222222' }}>
        Contact Person <InformationTooltipIcon title="Contact Person" />
      </h5>
      <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
          <div className="form-group">
            {Array.isArray(contactPersonOption) &&
            contactPersonOption.length > 0 ? (
              <Controller
                name="tblUserId"
                control={control}
                render={({ field }) => {
                  const formattedOptions = (contactPersonOption || [])
                    .filter((opt: any) => opt && (opt.id || opt.value)) // guard against undefined/null
                    .map((opt: any) => ({
                      label: opt.label || opt.name || opt.fullName || 'Unknown',
                      value: opt.value ?? opt.id ?? '',
                    }));

                  return (
                    <MultiSelectWithSearch
                      {...field}
                      options={formattedOptions}
                      value={field.value ?? ''}
                      onChange={(event) =>
                        field.onChange(event.target.value || '')
                      }
                      error={!!errors.tblUserId}
                      placeholder="Search Contact Person and Add New Contact Person"
                      searchConfig={{ placeholder: 'Search Contact Person' }}
                    />
                  );
                }}
              />
            ) : (
              <p>No contact person options available.</p>
            )}
          </div>
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <InformationTooltipIcon title="First Name" labelName="First Name" />
            <ControllerTextField
              name="contactPersonFirstName"
              type="text"
              color="info"
              size="small"
              control={control}
              errors={errors}
              placeholder="Enter First Name"
              maxLength={100}
              icon={userLogo}
            />
          </div>
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <InformationTooltipIcon title="Last Name" labelName="Last Name" />
            <ControllerTextField
              name="contactPersonLastName"
              type="text"
              color="info"
              size="small"
              control={control}
              errors={errors}
              placeholder="Enter Last Name"
              maxLength={FieldLimits.lastName}
              icon={userLogo}
            />
          </div>
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <InformationTooltipIcon
              title="Mobile Number"
              labelName="Mobile Number"
            />
            <Controller
              name="contactPersonPhone"
              control={control}
              defaultValue=""
              render={({ field }) => {
                const errorMessage = errors.contactPersonPhone?.message ?? null;
                return (
                  <PhoneInputField
                    {...field}
                    value={field?.value ?? null}
                    onChange={(e) => field.onChange(e.target.value)}
                    error={errorMessage}
                    placeholder="04XX XXX XXX"
                    icon={contactPersonPhoneIcon}
                  />
                );
              }}
            />
          </div>
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <InformationTooltipIcon
              title="Email Address"
              labelName="Email Address"
            />
            <ControllerTextField
              name="contactPersonEmail"
              type="email"
              color="info"
              size="small"
              control={control}
              errors={errors}
              placeholder="Enter Email Address"
              maxLength={FieldLimits.email}
              icon={IconEmail}
            />
          </div>
        </Grid>
      </Grid>
    </>
  );
};

export default ContactPersonField;

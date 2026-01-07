// eslint-disable-next-line import/order
import { Box, Button, Grid } from '@mui/material';
// import { useState } from 'react';
// import { toast } from 'react-toastify';

// import { API_BASE_URL, postDataWithFormData } from '@/services/apiservices';

import { useNavigate } from 'react-router-dom';

import 'react-toastify/dist/ReactToastify.css';
import VerifiedIcon from '../../../../assets/TenantThankyouIcon.svg';

import classes from './TenantRegistrationMain.module.css';

// interface FormFields {
//   businessName: string;
//   businessEmail: string;
//   businessPhone: string;
//   contactName: string;
//   contactEmail: string;
//   contactPhone: string;
// }

export const TenantRegistrationThankYou = ({
  setActiveStep,
}: {
  setActiveStep: any;
}) => {
  const navigate = useNavigate();
  // const [, setUserSuccess] = useState(false);
  // const [image] = useState<File | null>(null);
  // const [formData] = useState<FormFields>({
  //   businessName: '',
  //   businessEmail: '',
  //   businessPhone: '',
  //   contactName: '',
  //   contactEmail: '',
  //   contactPhone: '',
  // });

  // const [errors, setErrors] = useState<Partial<FormFields>>({});

  // const validateField = (name: keyof FormFields, value: string) => {
  //   let errorMessage = '';

  //   switch (name) {
  //     case 'businessName':
  //       if (!value) {
  //         errorMessage = 'Business Name is required';
  //       }
  //       break;
  //     case 'businessEmail':
  //       if (!value) {
  //         errorMessage = 'Business Email is required';
  //       } else if (!/\S+@\S+\.\S+/.test(value)) {
  //         errorMessage = 'Please enter a valid email address';
  //       }
  //       break;
  //     case 'businessPhone':
  //       if (!value) {
  //         errorMessage = 'Business Phone Number is required';
  //       } else if (!/^\+\d{12}$/.test(value)) {
  //         errorMessage = 'Please enter a valid phone number (10-15 digits)';
  //       }
  //       break;
  //     case 'contactName':
  //       if (!value) {
  //         errorMessage = 'Contact Person Name is required';
  //       }
  //       break;
  //     case 'contactEmail':
  //       if (!value) {
  //         errorMessage = 'Contact Email is required';
  //       } else if (!/\S+@\S+\.\S+/.test(value)) {
  //         errorMessage = 'Please enter a valid email address';
  //       }
  //       break;
  //     case 'contactPhone':
  //       if (!value) {
  //         errorMessage = 'Contact Phone Number is required';
  //       } else if (!/^\+\d{12}$/.test(value)) {
  //         errorMessage = 'Please enter a valid phone number (10-15 digits)';
  //       }
  //       break;
  //     default:
  //       break;
  //   }

  //   setErrors((prevErrors) => ({
  //     ...prevErrors,
  //     [name]: errorMessage,
  //   }));
  // };

  // const handleSubmit = (e: React.FormEvent) => {
  //   e.preventDefault();

  //   const isValid = Object.keys(formData).every((key) => {
  //     const fieldName = key as keyof FormFields;
  //     validateField(fieldName, formData[fieldName]);
  //     return !errors[fieldName];
  //   });

  //   if (isValid) {
  //     if (image) {
  //       (async () => {
  //         try {
  //           const formDataInput = new FormData();
  //           formDataInput.append('FormFile', image);
  //           for (const [key, value] of formDataInput.entries()) {
  //             if (value instanceof File) {
  //               console.log('File name:', value.name);
  //               console.log('File size:', value.size);
  //             }
  //           }
  //           const resposne: any = await postDataWithFormData(
  //             `${API_BASE_URL}/tenant-register?TenantName=${formData.businessName}&EmailAddress=${formData.businessEmail}&Phone=${formData.businessPhone}&ContactPersonName=${formData.contactName}&ContactPersonEmail=${formData.contactEmail}&ContactPersonPhone=${formData.contactPhone}&Status=1&CreatedBy=1`,
  //             formDataInput,
  //             { 'Content-Type': 'multipart/formdata' },
  //           );
  //           console.log(resposne);
  //           toast.success('Business Successfully Created!');
  //           setUserSuccess(true);
  //         } catch (err) {
  //           console.log(err);
  //         }
  //       })();
  //     }
  //   }
  // };

  return (
    <div className={`${classes.thankyouMain} py-32 bg-[#f8f8f8] mt-12`}>
      <Box className="contents p-3 text-center">
        <div className="thank-you-icon">
          <img
            src={VerifiedIcon}
            height={109}
            width={109}
            alt="verified-icon"
          />
        </div>
        <h3 className="thank-you-message text-center">
          Thank you for configuring your business!
        </h3>

        <p className="thankyoupage-firstsection px-10 pb-5">
          Thank you for configuring your business! Please take a moment to
          review the locations and service areas you&apos;ve set up. You can
          further customise and fine-tune your locations, as well as set
          specific rules, from our locations and areas screen to better optimise
          your rostering needs.
        </p>
        <div className="btn-column device-sticky-btn justify-center w-7/12">
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <div className="btn-container btn-gap flex">
                <Button
                  onClick={() => setActiveStep(0)}
                  className="btn btn-primary"
                  size="large"
                  variant="text"
                >
                  Edit Details
                </Button>
                <Button
                  onClick={() => navigate('/app/location-area')}
                  className="btn  btn-dark"
                  size="large"
                  variant="text"
                >
                  Check Locations & Area
                </Button>
              </div>
            </Grid>
          </Grid>
        </div>
      </Box>
    </div>
  );
};

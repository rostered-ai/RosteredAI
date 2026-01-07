const Messages = {
  LOGIN: {
    email: {
      required: 'Please enter your email address.',
      invalid:
        'The email address you entered is invalid. Please check the format (e.g. name@example.com).',
    },
    password: {
      required: 'Please enter your password.',
      minLength: 'Your password must be at least 8 characters long.',
      invalid:
        'Your password must be at least 8 characters long and include letters, numbers, and special characters.',
    },
    success: 'Logged in Successfully!',
    suggestion: 'Suggestion',
  },

  FORGOT_PASSWORD: {
    email: {
      required: 'Please enter your email address.',
      invalid:
        'The email address you entered is invalid. Please check the format (e.g. name@example.com).',
    },
    success: 'A password reset email has been sent. Please check your inbox.',
  },

  BUSINESS_ACCOUNT: {
    businessName: {
      required: 'Please enter your business name.',
      limitExceeded:
        'The input exceeds the allowed character limit. Please shorten your entry.',
    },
    dropdown: 'Please select an option from the list.',
    businessEmail: {
      required: 'Please enter your business email address.',
      invalid:
        'The email address you entered is invalid. Please check the format (e.g. name@example.com).',
    },
    businessPhone: {
      required: 'Please enter your business Phone Number.',
      invalid:
        'The phone number entered is invalid. Use a valid format (e.g. 04 XXXX XXXX).',
    },
    firstName: { required: 'Please enter your first name.' },
    lastName: { required: 'Please enter your last name.' },
    contactEmail: {
      required: "Please enter the contact person's email address.",
      invalid:
        'The email address you entered is invalid. Please check the format (e.g. name@example.com).',
    },
    contactMobile: {
      required: "Please enter the contact person's mobile number.",
      invalid:
        'The mobile number entered is invalid. Please use a valid format (e.g. 04XX XXX XXX).',
    },
  },

  SET_NEW_PASSWORD: {
    newPassword: {
      required: 'Please enter a new password.',
      strength:
        'Your password must be at least 8 characters long and include letters, numbers, and special characters.',
    },
    confirmPassword: {
      required: 'Please confirm your password.',
      mismatch:
        'The passwords do not match. Please make sure both entries are identical.',
    },
    success: 'Your password has been changed successfully.',
  },

  BUSINESS_PROFILE: {
    businessName: { required: 'Please enter your business name.' },
    businessEmail: {
      required: 'Please enter your business email address.',
      invalid:
        'The email address entered is invalid. Please use a valid format (e.g. name@domain.com).',
    },
    businessPhone: {
      required: 'Please enter your business phone number.',
      invalid:
        'The phone number entered is invalid. Use a valid format (e.g. 04 XXXX XXXX).',
    },
    firstName: { required: 'Please enter the contact person’s first name.' },
    lastName: { required: 'Please enter the contact person’s last name.' },
    email: {
      required: 'Please enter the contact person’s email address.',
      invalid:
        'The email address entered is invalid. Please use a valid format (e.g. name@domain.com).',
    },
    phone: {
      required: 'Please enter the contact person’s mobile number.',
      invalid:
        'The mobile number entered is invalid. Use a valid format (e.g. 04XX XXX XXX).',
    },
    logo: {
      upload: 'Upload Logo',
    },
    addressLine1: { required: 'Please enter the street address (Line 1).' },
    addressLine2: { required: 'Please enter the street address (Line 2).' },
    suburb: { required: 'Please enter the suburb.' },
    state: { required: 'Please select a state.' },
    postcode: {
      required: 'Please enter the postcode.',
      invalid: 'The postcode must be 4 digits.',
      number: 'Please enter the postcode.',
    },
    success: 'Your business profile has been created successfully.',
  },

  LOCATION_SETUP: {
    locationName: { required: 'Please enter the location name.' },
    addressLine1: { required: 'Please enter the street address (Line 1).' },
    addressLine2: { required: 'Address Line 2 are required.' },
    suburb: { required: 'Please enter the suburb.' },
    state: { required: 'Please select a state.' },
    postalCode: {
      required: 'Please enter the postcode.',
      invalid: 'The postcode must be 4 digits.',
    },
    capacity: {
      required: 'Please specify the location’s capacity.',
      minValue: 'Location capacity must be at least 1.',
    },
    industry: { required: 'Please select the industry.' },
    contactEmail: {
      required: 'Please enter the contact person’s email address.',
      invalid:
        'The email address entered is invalid. Please use a valid format (e.g. name@domain.com).',
    },
    contactFirstName: {
      required: 'Please enter the contact person’s first name.',
    },
    contactLastName: {
      required: 'Please enter the contact person’s last name.',
    },

    contactMobile: {
      required: 'Please enter the contact person’s mobile number.',
      invalid:
        'The phone number entered is invalid. Use a valid format (e.g. 04XX XXX XXX).',
    },
    success: 'Your location has been added successfully.',
  },

  AREA_SETUP: {
    businessLocation: { required: 'Please select a business location.' },
    areaName: { required: 'Please enter the area name.' },
    areaCapacity: { required: 'Please enter the area capacity.' },
    staffRatio: {
      required: 'Please enter the staff compliance ratio.',
      invalid: 'The ratio must be a number (e.g 1:24, or 24)',
    },
    qualification: { required: 'Please specify the required qualification.' },
    tags: {
      required: 'Please add at least one tag with a colour.',
    },
    success: 'The area has been added successfully.',
  },

  SSO_SETUP: {
    tenantSuccess: 'The tenant domain has been added successfully.',
  },

  LOCATIONS: {
    name: { required: 'Please enter the location name.' },
    shortCode: { required: 'Please enter a location short code.' },
    addressLine1: { required: 'Please enter the street address (Line 1).' },
    addressLine2: { required: 'Address Line 2 is required.' },
    suburb: { required: 'Please enter the suburb.' },
    locationCapacity: {
      required: 'Please specify the location’s capacity.',
      minValue: 'Location capacity must be at least 1.',
      maxValue: 'Capacity cannot exceed 55555 digits',
    },
    state: { required: 'Please select a state.' },
    postcode: {
      required: 'Please enter the postcode.',
      invalid: 'The postcode must be 4 digits.',
    },
  },

  LOCATIONS_GROUP: {
    name: {
      required: 'Please enter the location group name.',
      length: 'Group name must be at most 100 characters',
      regex:
        'Group name can only contain letters, numbers, and single spaces between words',
    },
  },

  AREA: {
    businessLocation: { required: 'Please select a business location.' },
    name: { required: 'Please enter a name for the area.' },
    tags: { required: 'Please select at least one coloured tag.' },
    staff: { required: 'Please assign staff to this area.' },
    manager: { required: 'Please select a manager from the dropdown list.' },
    qualifications: {
      required: 'Please specify the required qualifications for this area.',
    },
  },

  STAFF: {
    firstName: { required: 'Please enter the staff member’s first name.' },
    middleName: { required: 'Please enter the staff member’s middle name.' },
    lastName: { required: 'Please enter the staff member’s last name.' },
    email: {
      required: 'Please enter the staff’s email address.',
      invalid:
        'The email address entered is invalid. Please use a valid format (e.g. name@domain.com).',
    },
    mobile: {
      required: "Please enter a staff's mobile number.",
      invalid:
        'Please enter a mobile number in a valid format (e.g. 04XX XXX XXX).',
    },
    phone: {
      required: 'Please enter a phone number in a valid format.',
      invalid:
        'The phone number entered is invalid. Use a valid format (e.g. 04 XXXX XXXX).',
    },
    dateOfBirth: {
      invalid: 'Employee must be at least 18 years old.',
    },
    areas: { required: 'Please assign at least one area to the staff member.' },
    defaultArea: {
      required: 'Please select a primary area for this staff member.',
    },
    contracts: { required: 'Please select at least one contract.' },
    documents: {
      required: 'Please upload all required documents.',
      invalid:
        'Only JPEG, PNG, JPG, PDF, Excel or Word files are accepted. Please upload valid file types.',
    },
    success: 'Staff added successfully!',
  },

  CONTRACTS: {
    templateName: {
      required: 'Please enter the template name.',
      min: 'Template name must contain at least 3 characters.',
      max: 'Template name cannot exceed 100 characters.',
    },
    employmentType: {
      required:
        'Please select the employment type (e.g. Full-time, Part-time, Casual).',
    },
    departmentRole: {
      required:
        'Please select the department & role (e.g. Marketing, Warehouse, Nursing Staff).',
    },
    tag: {
      required: 'Tag name is required',
      min: 'At least one tag is required',
    },
    documentContent: {
      required: 'Contract Details is required',
    },
    useCase: {
      required: 'Please select any one',
    },
    industryAward: { required: 'Please select the applicable industry award.' },
    classification: {
      required: 'Please choose a classification level for this role.',
    },
    allowances: {
      required:
        'Please specify any allowances applicable to this staff member.',
    },
    tags: {
      required:
        'Please add any relevant tags to help categorise this staff member.',
    },
    overrideRate: {
      required: 'Please enter an overriding hourly rate if applicable.',
    },
    annualSalary: {
      required: 'Please enter the annual salary for this staff member.',
    },
    weeklyHours: {
      required: 'Please enter the contracted weekly working hours.',
    },
  },

  DOCUMENT: {
    documentName: {
      required: 'Please enter the document name.',
      min: 'document name must contain at least 3 characters.',
      max: 'document name cannot exceed 100 characters.',
    },
  },

  ADD_USER: {
    firstName: {
      required: 'Please enter the user’s first name',
    },
    lastName: {
      required: 'Please enter the user’s last name',
    },
    emailAddress: {
      required: 'Please enter the user’s email address',
      invalid:
        'The email address is invalid. Use a valid format (e.g. name@domain.com).',
    },
    mobileNumber: {
      required: 'Please enter the user’s mobile number',
      minLength: 'Mobile number must be at least 10 digits',
      invalid:
        'The mobile number entered is invalid. Use a valid format (e.g. 04XX XXX XXX)',
    },
  },
};

export default Messages;

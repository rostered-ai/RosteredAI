export const FieldLimits = {
  // 🔁 Shared Across Modules
  tenantName: 50, // Business name
  email: 50, // Email fields
  password: 30, // Password fields
  personName: 30, // First, Middle, Last Name
  firstName: 30,
  middleName: 20,
  lastName: 40,
  PrefferedName: 30, // Preferred name
  addressLine1: 50,
  addressLine2: 50,
  suburb: 40,
  locationName: 30,
  areaName: 30,
  shortCode: 9,
  locationCapacity: 5,

  // 🏗️ Add/Edit Area Module
  visaRequiredStaff: 30,
  firstAidRequiredStaff: 30,
  updateGroupName: 30,
  newAreaGroup: 30,
  areaCapacity: 5,
  complianceRatio: 5,

  // 🕒 Leave & Unavailability Module
  reasonForDeclining: 1000,
  message: 1000,

  // 💬 System Message Module
  messageTitle: 50,
  messageContent: 200,
  actionButtonLabel: 30,
  actionButtonLink: 30,
  actionLinkText: 30,
  actionLinkURL: 30,

  // Contract Document Module
  contractDescription: 1000,
};

export const StandardFieldLimit = 30; // Default fallback for most text inputs

// use this in all input fields

// slotProps={{
// input: {
// inputProps: {
// maxLength: FieldLimits.tenantName,
// },
// },
// }}

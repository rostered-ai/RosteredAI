import React, { useEffect } from 'react';

import { getData } from '@/services/apiservices';

import { useManualEmployee, useManualStaff } from '../reuseablestores';

import { ManualStaffEmployeeDetails } from './addstaffnewemployee';
import { useNavigate } from 'react-router-dom';

export const ManualStaffRoute = () => {
  const { StaffManualId } = useManualStaff();
  const { changeValue } = useManualEmployee();
  const navigate = useNavigate();
  useEffect(() => {
    (async () => {
      try {
        const response: any = await getData(
          'staff',
          `/get-staff-manual-id?ID=${StaffManualId}`,
        );
        console.log(response);
        changeValue({
          TblStaffId: response.tblStaffId,
          TblUserId: response.tblUserId,
          TblTenantId: 55,
          TblStaffCategoryId: response.tblStaffCategoryId,
          HiredOn: response.hiredOn,
          TerminatedOn: response.terminatedOn,
          AddressLine1: response.addressLine1,
          AddressLine2: response.addressLine2,
          City: response.city,
          State: response.state,
          Country: response.country,
          PostCode: response.postCode,
          Status: response.status,
          CreatedBy: response.createdBy,
          CreatedDate: response.createdDate,
          ModifiedBy: response.modifiedBy,
          ModifiedDate: response.modifiedDate,
          FirstName: response.firstName,
          MiddleName: response.middleName,
          LastName: response.lastName,
          PrefferedName: response.prefferedName,
          EmailAddress: response.emailAddress,
          MobileNumber: response.mobileNumber,
          PhoneNumber: response.phoneNumber,
          DateOfBirth: response.dateOfBirth,
          Gender: response.gender,
          PayrollCesDt: response.PayrollCesDt,
          ProfilePic: response.ProfilePic,
          TimeClockPasscode: response.timeClockPasscode,
          PayrollId: response.PayrollId,
          RegType: 'Manual',
          IsDesktopLoginEnable: response.isDesktopLoginEnable,
        });
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  return (
    <React.Fragment>
      {/* {StaffManualId === 0 ? (
        <React.Fragment>
          <div className="inner-page-title flex bg-white">
            <h3>New Employee</h3>
          </div>
          <ManualStaffEmployeeDetails
            handleBack={() => { }}
            handleNext={() => { }}
          />
        </React.Fragment>
      ) : ( */}
      {/* <React.Fragment>
        <div>
          <Breadcrumbs
            sx={{ padding: '0.5rem' }}
            separator="›"
            aria-label="breadcrumb"
          >
            {breadcrumbs}
          </Breadcrumbs>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            minHeight="148px"
            borderRadius="20px"
            className={classes.profileBackground}
          >
            <div
              style={{
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 10,
                display: 'inline-flex',
              }}
            >
              <div style={{ width: 30, height: 30, position: 'relative' }}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    left: 30,
                    top: 0,
                    position: 'absolute',
                    background: '#01ADEF',
                    borderRadius: 9999,
                  }}
                >
                  <img src={pencilIcon} alt="pencilIcon" />
                </div>
              </div>
              <img
                style={{ width: 100, height: 100, borderRadius: 20 }}
                // src={ManualStaffEmployee.ProfilePic}
                src="https://rosteredaistoragedev.blob.core.windows.net/profilepic/252db779-022a-4dcf-befb-61be9a2d6c2e.jpg?sv=2022-11-02&ss=bfqt&srt=sco&spr=https&st=2024-11-21T13%3A48%3A54Z&se=2025-11-21T21%3A48%3A54Z&sp=rwdlacupiytfx&sig=jKux1cja1foE4zLYTW6eMVJiflys31H8yd90lCrD4CE%3D"
                alt="place-holder"
              />
              <span
                style={{
                  color: '#222222',
                  fontSize: 20,
                  alignSelf: 'center',
                  fontFamily: 'DM Sans',
                  fontWeight: '600',
                  wordWrap: 'break-word',
                }}
              >
                Mark John
              </span>
            </div>
            <div style={{ right: '40px', position: 'absolute' }}>
              <div
                style={{
                  color: '#222222',
                  fontSize: 14,
                  fontFamily: 'DM Sans',
                  fontWeight: '400',
                  wordWrap: 'break-word',
                }}
              >
                Switch Employee
              </div>
              <Select
                fullWidth
                value={selectedEmployee}
                onChange={(event: any) =>
                  setSelectedEmployee(event.target.value)
                }
                sx={{
                  background: 'white',
                  borderRadius: '10px',
                  border: '1px rgba(47.43, 47.43, 47.43, 0.20) solid',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 10,
                  display: 'inline-flex',
                }}
                variant="outlined"
              >
                <MenuItem value="select employee">select employee</MenuItem>
              </Select>
            </div>
          </Box>
        </div>
        <AddStaffTabView />
      </React.Fragment> */}
      {/* )} */}
      <div className="inner-page-title flex bg-white">
        <h3>New Employee</h3>
      </div>
      <ManualStaffEmployeeDetails
        handleBack={() => {
          navigate('/app/add-new-staff');
        }}
        handleNext={() => {}}
      />
      {/* <PaperlessStaff /> */}
    </React.Fragment>
  );
};

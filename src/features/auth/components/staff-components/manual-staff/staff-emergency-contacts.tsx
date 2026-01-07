import {
  Grid2 as Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import DeleteIcon from '@/assets/deleteIcon.svg';
import EditIcon from '@/assets/EditIcon.svg';
import Phone from '@/assets/emergency-contact.svg';
import { Spinner } from '@/components/ui/spinner';
import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';

import { useRefetchData } from '../../admin-components/admin-store';
import { useStaff } from '../reuseablestores';

import AddContactDialog from './add-contact-dialog';
import { usePermission } from '@/hooks/usePermission';
import { usePermissionContext } from '@/context/permission-context';
interface SelectedContact {
  contactName: string;
  relationship: string;
  mobileNumber: string;
  tblStaffEmergencyContactId?: any;
  tblStaffId: any;
}
interface AreaSelectorProps {
  handleNext?: () => void;
  handleBack?: () => void;
}

const StaffEmergencyContacts: React.FC<AreaSelectorProps> = ({
  handleNext,
  handleBack,
}) => {
  const { hasPermission } = usePermissionContext();
  const staffPermission = {
    isView: hasPermission('StaffManagement.StaffManagement', 'view'),
    isManage: hasPermission('StaffManagement.StaffManagement', 'manage'),
    isDelete: hasPermission('StaffManagement.StaffManagement', 'delete'),
  };
  // const staffPermission = usePermission('Staff Management');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allContacts, setAllContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState<SelectedContact>();
  const { staffDetails } = useStaff();
  const { refetchData } = useRefetchData();
  const id = getUserAI();

  const handleOpenDialog = () => setIsDialogOpen(true);
  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedContact(undefined);
  };
  const handleEditContact = (contact: SelectedContact) => {
    setSelectedContact(contact);
    setIsDialogOpen(true);
  };

  const deleteContact = async (contactId: any) => {
    try {
      const payload = {
        tblStaffEmergencyContactId: contactId,
        modifiedBy: id?.id,
      };
      await postData('staff', 'delete-staff-manual-emergency-contact', payload);
      toast.success('Emergency contact deleted successfully');
      getEmergencyContacts();
    } catch (error) {
      console.error('Error deleting contact:', error);
    }
  };

  const getEmergencyContacts = async () => {
    try {
      const response: any = await getData(
        'staff',
        `/get-staff-manual-emergency-contact-list-by-staff-id?TblStaffId=${staffDetails.tblStaffId}`,
      );
      setAllContacts(response);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      console.error(err);
    }
  };
  // Implement delete functionality here
  useEffect(() => {
    getEmergencyContacts();
  }, [refetchData]);
  return (
    <div className="form-container">
      <div className="inner-form-section">
        <div className="flex items-start">
          <div className="staff-emergency-title">
            <h5 className="inner-form-title">Emergency Contacts</h5>
            <p className="inner-form-subtitle">
              Add and edit {staffDetails?.firstName} {staffDetails?.lastName}'s
              emergency contacts
            </p>
          </div>
          {allContacts.length !== 0 && allContacts.length !== 4 && !loading && (
            <div className="staff-emergency-contacts">
              <button
                className="btn btn-outline-primary"
                onClick={handleOpenDialog}
              >
                + New Emergency Contact
              </button>
            </div>
          )}
        </div>
      </div>
      {loading && <Spinner />}
      {allContacts.length !== 0 && !loading && (
        <React.Fragment>
          <div className="table-responsive staff-emergency-table">
            <Table
              sx={{ minWidth: 650 }}
              size="small"
              aria-label="a dense table"
            >
              <TableHead style={{ backgroundColor: '#FAFAFA' }}>
                <TableRow>
                  <TableCell>Contact name</TableCell>
                  <TableCell>Phone number</TableCell>
                  <TableCell>Relationship to employee</TableCell>
                  <TableCell sx={{ textAlign: 'right' }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {allContacts.map((value: any) => (
                  <TableRow key={value?.tblStaffId}>
                    <TableCell component="th" scope="row">
                      {value.contactName}
                    </TableCell>
                    <TableCell>{value.mobileNumber}</TableCell>
                    <TableCell>{value.relationship}</TableCell>
                    <TableCell sx={{ textAlign: 'right' }}>
                      <button
                        className="btn btn-outline-dark btn-small copy-btn"
                        style={{ marginRight: '10px' }}
                        onClick={() =>
                          handleEditContact({
                            contactName: value.contactName,
                            relationship: value.relationship,
                            mobileNumber: value.mobileNumber,
                            tblStaffEmergencyContactId:
                              value.tblStaffEmergencyContactId,
                            tblStaffId: value.tblStaffId,
                          })
                        }
                      >
                        <img src={EditIcon} alt="edit-icon" />
                      </button>
                      <button
                        onClick={() =>
                          deleteContact(value.tblStaffEmergencyContactId)
                        }
                        className="btn btn-outline-danger btn-small copy-btn"
                      >
                        <img src={DeleteIcon} alt="delete-icon" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </React.Fragment>
      )}
      {allContacts.length === 0 && !loading && (
        <div className="staff-no-emergency-contacts text-center">
          <img src={Phone} alt="Emergency Icon" className="" />
          <p>Employee has no emergency contacts</p>
          <div>
            <button
              className="btn btn-outline-primary btn-small"
              onClick={handleOpenDialog}
            >
              + New Emergency Contact
            </button>
          </div>
        </div>
      )}

      <div className="btn-column">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid
            size={{
              xs: staffPermission.isManage ? 12 : 6,
              xl: staffPermission.isManage ? 6 : 3,
            }}
          >
            <div className="btn-container btn-gap flex">
              <button className="btn btn-dark" onClick={handleBack}>
                Back
              </button>
              {staffPermission.isManage && (
                <button onClick={handleNext} className="btn btn-primary">
                  Update & Next
                </button>
              )}
            </div>
          </Grid>
        </Grid>
      </div>

      <AddContactDialog
        selectedConatact={selectedContact}
        open={isDialogOpen}
        onClose={handleCloseDialog}
      />
    </div>
  );
};

export default StaffEmergencyContacts;

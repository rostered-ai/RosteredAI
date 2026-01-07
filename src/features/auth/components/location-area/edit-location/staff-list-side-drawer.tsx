import {
  Box,
  Divider,
  Drawer,
  IconButton,
  Pagination,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { useState } from 'react';

import deleteIcon from '@/assets/deleteIcon.svg';
// import mailIcon from '@/assets/mailIcon.svg';
import mailIcon from '@/assets/envelope.svg';
import NextPageIcon from '@/assets/NextPageIcon.svg';
import PrevPageIcon from '@/assets/PrevPageIcon.svg';
import { cn } from '@/utils/cn';

interface FoodAreaStaffListProps {
  open: boolean;
  onClose: () => void;
}

export const StaffListSideDrawer: React.FC<FoodAreaStaffListProps> = ({
  open,
  onClose,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const staffList = [
    { name: 'Kristin Watson', role: 'Manager', phone: '+61 417 234 567' },
    { name: 'Savannah Nguyen', role: 'Admin', phone: '+61 425 567 890' },
    { name: 'Darrell Steward', role: 'Manager', phone: '+61 424 234 567' },
    { name: 'Robert Fox', role: 'Employee', phone: '+61 428 567 890' },
    { name: 'Kristin Watson', role: 'Manager', phone: '+61 417 234 567' },
    { name: 'Savannah Nguyen', role: 'Admin', phone: '+61 425 567 890' },
    { name: 'Darrell Steward', role: 'Manager', phone: '+61 424 234 567' },
    { name: 'Robert Fox', role: 'Employee', phone: '+61 428 567 890' },
  ];

  const totalPages = Math.ceil(staffList.length / itemsPerPage);
  const currentItems = staffList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const handlePageChange = (
    event: React.ChangeEvent<unknown>,
    page: number,
  ) => {
    setCurrentPage(page);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{
      sx: {
        height: "100%",
        display: "flex",
        flexDirection: "column"
      },
      className: `side-popup area-staff-popup`,
    }}
    >
      <div className='side-popup-header'>
        <div className='side-popup-title-container'>
          <h6 className='side-popup-title'>Food Area Staff list</h6>
          <p className='side-popup-subtitle'>25 Staff Added in Food Area</p>
        </div>
        <button className='side-popup-close' onClick={onClose} aria-label="Close staff list drawer">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 1L1 11M1 1L11 11" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>
        </button>
      </div>
      <div className='side-popup-body'>
        <div className='area-staff-details-container'>
          {currentItems.map((staff, index) => (
            <div className='area-staff-details'
              key={index}
            >
              <div className='area-staff-details-content'>
                <span className='area-staff-details-title'>
                  {staff.name}
                </span>
                <ul className='area-staff-details-info'>
                  <li>{staff.role}</li>
                  <li>{staff.phone}</li>
                </ul>
              </div>
              <div className="copy-btn-group">
                <button className="btn btn-outline-primary btn-small copy-btn">
                  <img src={mailIcon} alt="mail-icon" />
                </button>
                <button className="btn btn-outline-danger btn-small copy-btn">
                  <img src={deleteIcon} alt="delete-icon" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className='side-popup-footer'>
        <div style={{ width: "100%" }}>
          <div className='pagination-container'>
            <div className="pagination-links">
              <IconButton
                size="small"
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className='first-page-btn'
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M11.727 12L12.667 11.06L9.61366 8L12.667 4.94L11.727 4L7.72699 8L11.727 12Z" /><path d="M7.33344 12L8.27344 11.06L5.2201 8L8.27344 4.94L7.33344 4L3.33344 8L7.33344 12Z" /></svg>
              </IconButton>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
                variant="text"
                color="primary"
                shape="rounded"
                size="small"
              />
              <IconButton
                onClick={handleNextPage}
                size="small"
                disabled={currentPage === totalPages}
                className='last-page-btn'
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M4.27301 4L3.33301 4.94L6.38634 8L3.33301 11.06L4.27301 12L8.27301 8L4.27301 4Z"></path><path d="M8.66656 4L7.72656 4.94L10.7799 8L7.72656 11.06L8.66656 12L12.6666 8L8.66656 4Z"></path></svg>
              </IconButton>
            </div>
          </div>
          <button
            onClick={() => { }}
            className="btn btn-primary"
          >
            Add New Staff Member
          </button>
        </div>
      </div>
    </Drawer>
  );
};

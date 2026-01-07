import {
  Button,
  Pagination,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { Spinner } from '@/components/ui/spinner';
import { getUserAI } from '@/lib/auth';
import { API_BASE_URL, getData, postData } from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import ActivateQuestion from '../../../../assets/ActivateQuestion.svg';
import DeactivateQuestion from '../../../../assets/DeactivateQuestion.svg';
import deleteIcon from '../../../../assets/deleteIcon.svg';
import NextPageIcon from '../../../../assets/NextPageIcon.svg';
import PrevPageIcon from '../../../../assets/PrevPageIcon.svg';
import classes from '../tenant-components/TenantRegistrationMain.module.css';

// eslint-disable-next-line import/no-unresolved
import { useAPITrigger } from './reuseablestores';

export const AddStaffOnboardQuestions = () => {
  const userId = getUserAI();
  const [question, setQuestion] = useState('');
  // const [id] = useState('');
  const [load, stLaoad] = useState(false);
  const [loading, setLoading] = useState(false);
  const [allQuestions, setAllQuestions] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [page, setPage] = useState(1);
  const { reRenderTable, changeValue } = useAPITrigger();
  const [questionStatus, setQustionStatus] = useState(false);
  const [rowsPerPage] = useState(5);

  const handlePageChange = (event: any, value: any) => {
    setPage(value);
  };

  useEffect(() => {
    stLaoad(true);
    (async () => {
      try {
        const resposne: any = await getData(
          'staff',
          `/api/StaffOnboardingQuestion/get-staff-onboard-question?TenantID=${userId?.tenantId}`,
        );
        console.log(resposne);
        setAllQuestions(resposne);
        setPage(1);
        stLaoad(false);
      } catch (err) {
        stLaoad(false);
        console.log(err);
      }
    })();
  }, [reRenderTable]);

  const handleSubmit = () => {
    setLoading(true);
    (async () => {
      try {
        const response: any = await postData(
          'staff',
          `/api/StaffOnboardingQuestion/save-staff-onboard-question`,
          {
            tblStaffOnboardQueId: '00000000-0000-0000-0000-000000000000',
            tblTenantId: userId?.tenantId,
            staffOnboardQuestion: question,
            status: true,
            isDeleted: false,
            createdBy: userId?.id,
            modifiedBy: userId?.id,
          },
        );
        console.log(response);
        toast.success('New Question added successfully!');
        setQuestion('');
        changeValue((prev: any) => prev + 1);
        setLoading(false);
      } catch (er) {
        console.error(er);
        setLoading(false);
      }
    })();
  };

  const handleStatusUpdate = (tblStaffOnboardQueId: any) => {
    (async () => {
      try {
        const response: any = await postData(
          'staff',
          `/api/StaffOnboardingQuestion/update-staff-onboard-question-status`,
          {
            tblStaffOnboardingQuestionId: tblStaffOnboardQueId,
            status: !questionStatus,
            modifiedBy: userId?.id,
          },
        );
        console.log(response);
        changeValue((prev: any) => prev + 1);
        setQustionStatus(!questionStatus);
      } catch (er) {
        console.error(er);
      }
    })();
  };

  const handleDeleteQue = (iD: any) => {
    (async () => {
      try {
        const response: any = await postData(
          'staff',
          `/api/StaffOnboardingQuestion/delete-staff-onboard-question?StaffOnboardingQuestionID=${iD}`,
          {},
        );
        console.log(response);
        toast.success('Staff Onboarding Question Deleted Successfully.');
        changeValue((prev: any) => prev + 1);
      } catch (err) {
        console.log(err);
      }
    })();
  };
  // const handleDeleteQuestion = () => {
  //   (async () => {
  //     try {
  //       const response: any = await postData(
  //         `${API_BASE_URL}/delete-staff-onboard-question?D=${id}`,
  //         {},
  //       );
  //       console.log(response);
  //       changeValue((prev: any) => prev + 1);
  //     } catch (er) {
  //       console.error(er);
  //     }
  //   })();
  // };



  const handleFirstPage = () => {
    if (page > 1) {
      setPage(1);
    }
  };

  const handleLastPage = () => {
    const totalPages = Math.ceil(allQuestions.length / rowsPerPage);
    if (page < totalPages) {
      setPage(totalPages);
    }
  };

  // Check if previous/next buttons should be disabled
  const totalPages = Math.ceil(allQuestions.length / rowsPerPage);
  const isFirstPage = page === 1;
  const isLastPage = page === totalPages;



  return (
    <>
      <div className='onboarding-question-form'>
        <h3 className='onboarding-question-title'>Staff will need to answer these questions as part of Onboarding. You'll see the answers on their profiles.</h3>
        <div className='form-group'>
          <label className='form-label'>Add a New Questions</label>
          <TextField
            fullWidth
            type="text"
            color="info"
            rows={3}
            autoComplete="false"
            placeholder="Write Your Question"
            multiline
            inputProps={{ maxLength: 500 }}
            name="question"
            value={question}
            onChange={(event: any) => setQuestion(event.target.value)}
          />
        </div>
        <Button className='btn btn-primary btn-min-width'
          disabled={question.length === 0 || loading}
          onClick={handleSubmit}
        >
          {loading ? <Spinner /> : `Add Question`}
        </Button>
      </div>
      <div className="onboarding-questions">
        <h4 className="onboarding-questions-title">Current Questions</h4>
        <div className="table-responsive">
          {load ? (
            <Spinner />
          ) : (
            <Table size="small" aria-label="a dense table">
              <TableHead style={{ backgroundColor: '#FAFAFA' }}>
                <TableRow>
                  <TableCell sx={{ fontFamily: 'DM Sans', fontWeight: 600, padding: '10px 20px' }}>
                    Name
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'DM Sans', fontWeight: 600, padding: '10px 20px' }}>
                    Status
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'DM Sans', fontWeight: 600, padding: '10px 20px' }}>
                    Completed at
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'DM Sans', fontWeight: 600, padding: '10px 20px' }}>
                    Sent at
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'DM Sans', fontWeight: 600, padding: '10px 20px' }}>
                    Area
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'DM Sans', fontWeight: 600, padding: '10px 20px' }}>
                    Locations
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'DM Sans', fontWeight: 600, padding: '10px 20px' }}>
                    Payroll Status
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'DM Sans', fontWeight: 600, textAlign: 'right', padding: '10px 20px' }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {allQuestions.map((value: any, index) => (
                  <TableRow
                    key={index}
                    sx={{
                      '&:last-child td, &:last-child th': { border: 0 },
                    }}
                  >
                    <TableCell
                      sx={{
                        paddingTop: '10px',
                        paddingBottom: '10px',
                      }}
                      component="td" scope="row">
                      <div>
                        {value.staffOnboardQuestion
                          .split('')
                          .slice(
                            0,
                            showAll
                              ? value.staffOnboardQuestion.split('').length
                              : 30,
                          )}

                        {value.staffOnboardQuestion.split('').length > 30 ? (
                          <Button
                            onClick={() => setShowAll(!showAll)}
                            size="small"
                            sx={{
                              textTransform: 'none',
                            }}
                          >
                            {showAll ? 'Show Less' : 'Show More'}
                          </Button>
                        ) : (
                          value.staffOnboardQuestion
                        )}
                      </div>
                    </TableCell>
                    <TableCell
                      sx={{
                        paddingTop: '10px',
                        paddingBottom: '10px',
                      }}
                      component="td" scope="row">
                      {value.status}
                    </TableCell>
                    <TableCell
                      sx={{
                        paddingTop: '10px',
                        paddingBottom: '10px',
                      }}
                      component="td" scope="row">
                      {value.detail}
                    </TableCell>
                    <TableCell
                      sx={{
                        paddingTop: '10px',
                        paddingBottom: '10px',
                      }}
                      component="td" scope="row">
                      {value.instance}
                    </TableCell>
                    <TableCell
                      sx={{
                        paddingTop: '10px',
                        paddingBottom: '10px',
                      }}
                      component="td" scope="row">
                      {value.additionalProp1}
                    </TableCell>
                    <TableCell
                      sx={{
                        paddingTop: '10px',
                        paddingBottom: '10px',
                      }}
                      component="td" scope="row">
                      {value.additionalProp2}
                    </TableCell>
                    <TableCell
                      sx={{
                        paddingTop: '10px',
                        paddingBottom: '10px',
                      }}
                      component="td" scope="row">
                      {value.additionalProp3}
                    </TableCell>
                    <TableCell
                      sx={{
                        paddingTop: '10px',
                        paddingBottom: '10px',
                      }}
                      className="actions-questions"
                      component="td"
                      scope="row"
                    >
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button
                          className={`btn btn-small ${value.status ? 'btn-outline-green' : 'btn-outline-naviblue'}`}
                          onClick={() =>
                            handleStatusUpdate(value.tblStaffOnboardQueId)
                          }
                        >
                          {value.status ? (
                            <span style={{ whiteSpace: 'nowrap' }}>Activate Question</span>
                          ) : (
                            <span style={{ whiteSpace: 'nowrap' }}>Deactivate Question</span>
                          )}
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteQue(value.tblStaffOnboardQueId)
                          }
                          className="btn btn-small btn-outline-danger copy-btn"
                        >
                          <img src={deleteIcon} alt="delete-icon-question" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
      <div className='pagination-container'>
        <div className='pagination-links'>
          <button onClick={handleFirstPage} className={`first-page-btn ${isFirstPage ? 'disabled' : ''}`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M11.727 12L12.667 11.06L9.61366 8L12.667 4.94L11.727 4L7.72699 8L11.727 12Z"></path><path d="M7.33344 12L8.27344 11.06L5.2201 8L8.27344 4.94L7.33344 4L3.33344 8L7.33344 12Z"></path></svg>
          </button>
          <Pagination
            count={Math.ceil(allQuestions.length / rowsPerPage)}
            page={page}
            onChange={handlePageChange}
            variant="text"
            color="primary"
            shape="rounded"
          />
          <button onClick={handleLastPage} className={`last-page-btn ${isLastPage ? 'disabled' : ''}`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M4.27301 4L3.33301 4.94L6.38634 8L3.33301 11.06L4.27301 12L8.27301 8L4.27301 4Z"></path><path d="M8.66656 4L7.72656 4.94L10.7799 8L7.72656 11.06L8.66656 12L12.6666 8L8.66656 4Z"></path></svg>
          </button>
        </div>
      </div>
    </>
  );
};

import { NavLink, useNavigate, useParams } from 'react-router-dom';
import { Box } from '@mui/material';
import { useContractIdStore } from './zustandState';
import { postData } from '@/services/apiservices';
import { toast } from 'react-toastify';
import { getStaffAI } from '@/lib/auth';
import DocusealFormLayout from '@/components/docuseal/DocusealFormLayout';

export const ViewContract = () => {
  const { id } = useParams<{ id: string }>();

  const staff = getStaffAI();

  const navigate = useNavigate();
  const { clearContractId, pdfUrl, clearPdfUrl, dataContract } =
    useContractIdStore();

  const handleOnCompleteSign = async (data: any) => {
    try {
      const response: any = await postData(
        'staff',
        '/api/Contract/update-contract-status',
        {
          submissionId: data.submission_id,
          status: 'e833aa07-071f-445b-8a93-33ef108bf3c1',
          signDate: data.completed_at,
          performedByUserId: staff?.id,
          ipAddress: '',
          comment: 'Signed Completed',
        },
      );
      console.log('Contract status updated successfully:', response);
      navigate(`/staff/profiles/`);
      clearContractId();
      clearPdfUrl?.();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || 'Failed to update contract status',
      );
    }
  };

  return (
    <div className="inner-page-container">
      <div className="staff-header-breadcrumb">
        <ul className="breadcrumb">
          <li>
            <NavLink to={'/staff/profiles/'}>Profile</NavLink>
          </li>
          <li>
            <NavLink to={'/staff/profiles/'}>HR</NavLink>
          </li>
          <li className="selected">{dataContract?.templateName || '-'}</li>
        </ul>
      </div>

      <Box sx={{ p: 3, bgcolor: '#fff', borderRadius: 2, boxShadow: 2 }}>
        {!pdfUrl ? (
          <DocusealFormLayout
            slug={id}
            email={staff?.emailAddress}
            onComplete={handleOnCompleteSign}
          />
        ) : (
          <Box sx={{ width: '100%', height: '80vh' }}>
            <iframe
              src={pdfUrl}
              width="100%"
              height="100%"
              style={{ border: 'none' }}
              title={dataContract?.templateName || 'Contract Document'}
            />
          </Box>
        )}
      </Box>
    </div>
  );
};

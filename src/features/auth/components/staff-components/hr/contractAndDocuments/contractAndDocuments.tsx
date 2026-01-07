import { CircularProgress, Typography } from '@mui/material';
import OnboardingStaff from '../../../contract/onboardingProcess/OnboardingStaff';
import { useStaff } from '../../reuseablestores';
import { useMenuState } from '../../../contract/useMenuState';
import SendContractPanel from '../../../contract/documentTemplate/SendContractPanel';
import { useEffect, useState } from 'react';
import classes from '../../../tenant-components/TenantRegistrationMain.module.css';

interface TitleBlockProps {
  title: string;
  subtitle: string;
}

export const TitleBlock = ({ title, subtitle }: TitleBlockProps) => (
  <div>
    <Typography sx={titleStyles}>{title}</Typography>
    <Typography sx={subtitleStyles}>{subtitle}</Typography>
  </div>
);

const titleStyles = {
  fontFamily: 'DM Sans',
  fontSize: '20px',
  fontWeight: '600',
  color: '#222222',
};

const subtitleStyles = {
  fontFamily: 'DM Sans',
  fontSize: '14px',
  fontWeight: '400',
  color: '#222222',
  opacity: 0.6,
};

const ContractAndDocuments = () => {
  const { staffDetails } = useStaff();
  const [staffData, setStaffData] = useState<{ label: string; value: string }>({
    label: '',
    value: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [staffUserId, setStaffUserId] = useState('');
  const [refresh, setRefresh] = useState(0);
  const menuState = useMenuState();

  useEffect(() => {
    if (staffDetails) {
      console.log('staffDetails', staffDetails);
      setStaffUserId(staffDetails?.tblUserId);
      const name =
        `${staffDetails?.firstName ?? ''} ${staffDetails?.lastName ?? ''}`.trim();
      setStaffData({ label: name, value: staffDetails.tblUserId });
      setIsLoading(false);
    }
  }, [staffDetails]);

  const handleSendContractPanel = () => {
    menuState.setDocumentType('sendContractPanel');
  };

  return (
    <>
      {isLoading ? (
        <CircularProgress className={classes.circularProgress} />
      ) : (
        <div>
          <div className="flex justify-between items-center mb-5">
            <div>
              <TitleBlock
                title="Contracts"
                subtitle={`The Contracts sent to ${staffData.label}`}
              />
            </div>

            <button
              className="btn btn-primary btn-medium !rounded-lg"
              onClick={handleSendContractPanel}
            >
              Send Contract or Document
            </button>
          </div>

          <OnboardingStaff
            isFilter={false}
            type="Contract"
            staffUserId={staffUserId}
            refresh={refresh}
          />

          <div className="flex justify-between items-center mt-3 mb-5">
            <TitleBlock
              title="Documents"
              subtitle={`The Documents sent to ${staffData.label}`}
            />
          </div>

          <OnboardingStaff
            isFilter={false}
            type="Document"
            staffUserId={staffUserId}
            refresh={refresh}
          />

          {menuState.document.sendContractPanel && (
            <SendContractPanel
              menuState={menuState}
              contractSentData={null}
              isContract={false}
              staffProfile={staffData}
              refresh={() => setRefresh((prev) => prev + 1)}
            />
          )}
        </div>
      )}
    </>
  );
};

export default ContractAndDocuments;

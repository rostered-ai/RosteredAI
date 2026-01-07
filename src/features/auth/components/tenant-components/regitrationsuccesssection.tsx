import { Box } from '@mui/material';
import { ChevronsRight } from 'lucide-react';

import { Button } from '@/components/ui/button';

import VerifiedIcon from '../../../../assets/TenantThankyouIcon.svg';
import Thankyou3rd from '../../../../assets/Thankyo3rd.svg';
import Thankyou2nd from '../../../../assets/Thankyou2nd.svg';
import Thankyoupage1st from '../../../../assets/Thankyoupage1st.svg';

import classes from './TenantRegistrationMain.module.css';

export const RegistrationSuccess = ({
  businessEmail,
}: {
  businessEmail?: any;
}) => {
  return (
    <div className={classes.thankyouMain}>
      <Box
        sx={{
          display: 'contents',
          p: 3,
        }}
      >
        <div className="thank-you-icon">
          <img
            src={VerifiedIcon}
            height={192}
            width={192}
            alt="verified-icon"
          />
        </div>
        <h3 className="thank-you-message text-center">
          Thank You for Registering Your Business!
        </h3>
        <div className={classes.thankyouPtage}>
          <p className="thankyoupage-firstsection">
            Thank you for providing your business details. We&apos;ve sent a
            confirmation email to the address you provided{' '}
            <b>{businessEmail}</b>. Please check your inbox and click the
            activation link to verify your account.
            <p className={classes.activatedsteptitle}>
              Once activated, Flow Below 3 Step Process
            </p>
          </p>

          <div
            className={`md thank-you-steps my-5 flex flex-row items-center justify-center gap-2 ${classes.thankyouhorizontalbuton}`}
          >
            <Button
              disabled
              icon={<img src={Thankyoupage1st} alt="Thankyoupage1st" />}
            >
              1. Verify account
            </Button>
            <ChevronsRight />
            <Button
              className={classes.thankyoupagebflexbtn}
              disabled
              icon={<img src={Thankyou2nd} alt="Thankyoupage1st" />}
            >
              2. Set your password
            </Button>
            <ChevronsRight />
            <Button
              disabled
              icon={<img src={Thankyou3rd} alt="Thankyoupage1st" />}
            >
              3. Login and finish your business set up.
            </Button>
          </div>
          <p>
            If you don’t see the email in your inbox, please check your spam or
            junk folder, or contact our support Area for assistance.
          </p>
        </div>
        <Button
          type="submit"
          variant="default"
          onClick={() => {
            window.location.href = 'mailto:';
          }}
          className="btn btn-primary btn-medium"
        >
          Open Your Mail
        </Button>
        {/* <div className="flex justify-center">
          <Button
            variant="default"
            onClick={() => {
              window.location.href = 'mailto:';
            }}
            className="btn btn-primary"
          >
            Open Your Mail
          </Button>
        </div> */}
      </Box>
    </div>
  );
};

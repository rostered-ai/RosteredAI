import { InputAdornment, TextField } from '@mui/material';
import { useState } from 'react';

import CopyIcon from '../../../../assets/copyIcon.svg';
import StaffInvteSvg from '../../../../assets/StaffInvteSvg.svg';

export default function StaffSidebarImage() {
  const [inviteMsg, setInviteMsg] = useState('');

  return (
    <div>
      <img src={StaffInvteSvg} alt="StaffInvteSvg" />
      <h5>Invite with a unique link</h5>
      <p>
        Don’t know your team’s email addresses? Share the unique link below to
        get your team onto your Deputy workplace faster. To keep things secured,
        you will need to approve each request.
      </p>
      <TextField
        type="email"
        color="info"
        autoComplete="false"
        placeholder="Enter your Email Address"
        size="small"
        name="addressLine1"
        value={inviteMsg}
        onChange={(e: any) => setInviteMsg(e.target.value)}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <img alt="micro" src={CopyIcon} />
            </InputAdornment>
          ),
          autoComplete: 'new-password',
        }}
      />
    </div>
  );
}

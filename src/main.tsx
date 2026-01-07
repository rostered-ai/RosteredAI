import { GoogleOAuthProvider } from '@react-oauth/google';
import { registerLicense } from '@syncfusion/ej2-base';
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { ToastContainer } from 'react-toastify';

import { App } from './app';
import 'react-toastify/dist/ReactToastify.css';
import { enableMocking } from './testing/mocks';
const root = document.getElementById('root');
if (!root) throw new Error('No root element found');

enableMocking().then(() => {
  registerLicense(
    'Ngo9BigBOggjHTQxAR8/V1NDaF5cWGBCf1JpR2NGfV5ycEVAalxRTnZfUiweQnxTdEFiWX1fcHJVT2JZUUB2Wg==',
  );

  createRoot(root).render(
    <React.StrictMode>
      <GoogleOAuthProvider clientId="666185155056-ftisr2f5nj44usevdeal13g1tuf2etd0.apps.googleusercontent.com">
        <App />
        <ToastContainer />
      </GoogleOAuthProvider>
    </React.StrictMode>,
  );
});

import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import MicrosoftLogin from 'react-microsoft-login';
import { Link, useSearchParams } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Form, Input } from '@/components/ui/form';
import { loginInputSchema, useLogin } from '@/lib/auth';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
type LoginFormProps = {
  onSuccess: () => void;
};

export const LoginForm = ({ onSuccess }: LoginFormProps) => {
  const login = useLogin({
    onSuccess,
  });
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');
  //  const { loginWithRedirect } = useGoogleOneTapLogin();

  return (
    <div>
      <Form onSubmit={() => {}} schema={loginInputSchema}>
        {({ register, formState }) => (
          <>
            <Input
              data-testid="email"
              type="email"
              label="Email Address"
              error={formState.errors['email']}
              registration={register('email')}
            />
            <Input
              data-testid="password"
              type="password"
              label="Password"
              error={formState.errors['password']}
              registration={register('password')}
            />
            <div>
              <Button
                isLoading={login.isPending}
                type="submit"
                className="w-full"
              >
                Log in
              </Button>
            </div>
          </>
        )}
      </Form>
      <div className="mt-2 flex items-center justify-end">
        <div className="w-full">
          <GoogleLogin
            onSuccess={(credential) => {
              const credentialToken = credential.credential || '';
              const credentialResponseDecoded = jwtDecode(credentialToken);
              console.log(credentialResponseDecoded);
            }}
            onError={() => {
              console.log('Login Failed');
            }}
          />
          <MicrosoftLogin
            clientId="52ce8f9b-7856-468d-a82a-25b55aca7078"
            // eslint-disable-next-line react/no-children-prop
            authCallback={(err, data) => {
              console.log(data);
              console.log(err);
            }}
          >
            <div className="bsk-container">
              <button className="bsk-btn bsk-btn-default">
                <object
                  type="image/svg+xml"
                  data="https://s3-eu-west-1.amazonaws.com/cdn-testing.web.bas.ac.uk/scratch/bas-style-kit/ms-pictogram/ms-pictogram.svg"
                  className="x-icon"
                >
                  Sign In with Microsoft
                </object>
                <span>Sign in with Microsoft</span>
              </button>
            </div>
          </MicrosoftLogin>
        </div>
        <br />
        <div className="text-sm">
          <Link
            to={`/auth/register${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`}
            className="pr-2 font-medium text-blue-600 hover:text-blue-500"
          >
            Register
          </Link>
        </div>
      </div>
    </div>
  );
};

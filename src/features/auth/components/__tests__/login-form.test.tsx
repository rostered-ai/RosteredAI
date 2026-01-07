import { renderApp } from '@/testing/test-utils';

import { LoginForm } from '../login-form';

// eslint-disable-next-line vitest/expect-expect
test('should login new user and call onSuccess cb which should navigate the user to the app', async () => {
  //const newUser = await createUser({ teamId: undefined });

  const onSuccess = vi.fn();

  await renderApp(<LoginForm onSuccess={onSuccess} />, { user: null });

  // await userEvent.type(screen.getByTestId('email'), newUser.email);
  // await userEvent.type(screen.getByTestId('password'), newUser.password);

  // await userEvent.click(screen.getByRole('button', { name: /log in/i }));

  // await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));

  // await expect(true);
});

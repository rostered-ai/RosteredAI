import * as React from 'react';
import { useNavigate } from 'react-router-dom';

import { Head } from '@/components/seo';
import { getUserAI } from '@/lib/auth';
import { useSelector } from 'react-redux';
import { loginUserDetails } from '@/features/auth/authslice';

type LayoutProps = {
  children: React.ReactNode;
  title: string;
};

export const AuthLayout = ({ children, title }: LayoutProps) => {
  const user = getUserAI();

  const token = useSelector(loginUserDetails);

  console.log('token', token);

  const navigate = useNavigate();

  if (user) {
    navigate('/app', {
      replace: true,
    });
  }

  return (
    <>
      <Head title={title} />
      {children}
    </>
  );
};

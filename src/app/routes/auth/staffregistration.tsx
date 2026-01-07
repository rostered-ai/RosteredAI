/* eslint-disable prettier/prettier */


import { ContentLayout } from '@/components/layouts';
import { StaffRegisterForm } from '@/features/auth/components/staff-registration-form';


export const StaffRegisterRoute = () => {


    return (
        <ContentLayout title="Staff Registration">
            <StaffRegisterForm />
        </ContentLayout>
    );
};

/* eslint-disable prettier/prettier */


import { ContentLayout } from '@/components/layouts';
import { TenantRegisterForm } from '@/features/auth/components/tenant-registration-form';


export const TenantRegisterRoute = () => {


    return (
        <ContentLayout title="Tenant Registration">
            <TenantRegisterForm />
        </ContentLayout>
    );
};

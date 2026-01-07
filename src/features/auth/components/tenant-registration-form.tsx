/* eslint-disable tailwindcss/no-custom-classname */
import * as React from 'react';
import { useState } from 'react';

import { TenantAddressListForm } from '@/features/auth/components/tenant-components/addresslist';
import { TenantAreaListForm } from '@/features/auth/components/tenant-components/arealist';
import { TenantLocationListForm } from '@/features/auth/components/tenant-components/locationlist';
import { TenantSubSidebarForm } from '@/features/auth/components/tenant-components/tenantsubsidebar';

export const TenantRegisterForm = () => {
  const [tenanttoptab, settenanttoptab] = useState('1');

  return (
    <div>
      <div className="flex p-3 pl-1">
        {/* Sidebar / Navbar */}
        <div className="w-108">
          <nav className="flex space-x-4">
            <a
              href="#"
              onClick={() => settenanttoptab('1')}
              className={
                tenanttoptab == '1'
                  ? 'block border-b-4 border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:bg-gray-200'
                  : 'block border-b-4 border-transparent bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-b-[#077bff] hover:text-[#007bff]'
              }
            >
              Tenant
            </a>
            <a
              href="#"
              onClick={() => settenanttoptab('2')}
              className={
                tenanttoptab == '2'
                  ? 'block border-b-4 border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:bg-gray-200'
                  : 'block border-b-4 border-transparent bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-b-[#077bff] hover:text-[#007bff]'
              }
            >
              Address
            </a>
            <a
              href="#"
              onClick={() => settenanttoptab('3')}
              className={
                tenanttoptab == '3'
                  ? 'block border-b-4 border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:bg-gray-200'
                  : 'block border-b-4 border-transparent bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-b-[#077bff] hover:text-[#007bff]'
              }
            >
              Location
            </a>
            <a
              href="#"
              onClick={() => settenanttoptab('4')}
              className={
                tenanttoptab == '4'
                  ? 'block border-b-4 border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:bg-gray-200'
                  : 'block border-b-4 border-transparent bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-b-[#077bff] hover:text-[#007bff]'
              }
            >
              Area
            </a>
          </nav>
        </div>
      </div>
      <hr className="m-1 border-t-2 border-blue-500" />
      <div>
        {tenanttoptab == '1' && <TenantSubSidebarForm />}
        {tenanttoptab == '2' && <TenantAddressListForm />}
        {tenanttoptab == '3' && <TenantLocationListForm />}
        {tenanttoptab == '4' && <TenantAreaListForm />}
      </div>
    </div>
  );
};

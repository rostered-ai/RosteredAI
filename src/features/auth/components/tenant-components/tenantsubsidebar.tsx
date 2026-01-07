/* eslint-disable prettier/prettier */
/* eslint-disable tailwindcss/no-custom-classname */
import * as React from 'react';
import { useState } from 'react';

import { TenantAddressForm } from '@/features/auth/components/tenant-components/address';
import { TenantAreaForm } from '@/features/auth/components/tenant-components/area';
import { TenantDomainForm } from '@/features/auth/components/tenant-components/domain';
import { TenantLocationForm } from '@/features/auth/components/tenant-components/location';
import { TenantForm } from '@/features/auth/components/tenant-components/tenant';


export const TenantSubSidebarForm = () => {
    const [tenanttab, settenanttab] = useState('1');

    return (
        <div className="container mx-auto flex p-0">
            {/* Sidebar / Navbar */}
            <div className="w-1/5">
                <nav className="flex-1 space-x-4 pt-4">
                    <ul>
                        <li className="mb-4">
                            <a
                                href="#"
                                onClick={() => settenanttab('1')}
                                className={
                                    tenanttab === '1'
                                        ? 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:border-r-[5px]'
                                        : 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-r-[5px] hover:text-[#007bff]'
                                }
                            >
                                Tenant
                            </a>
                        </li>
                        <li className="mb-4">
                            <a
                                href="#"
                                onClick={() => settenanttab('2')}
                                className={
                                    tenanttab === '2'
                                        ? 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:border-r-[5px]'
                                        : 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-r-[5px] hover:text-[#007bff]'
                                }
                            >
                                Address
                            </a>
                        </li>
                        <li className="mb-4">
                            <a
                                href="#"
                                onClick={() => settenanttab('3')}
                                className={
                                    tenanttab === '3'
                                        ? 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:border-r-[5px]'
                                        : 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-r-[5px] hover:text-[#007bff]'
                                }
                            >
                                Location
                            </a>
                        </li>
                        <li className="mb-4">
                            <a
                                href="#"
                                onClick={() => settenanttab('4')}
                                className={
                                    tenanttab === '4'
                                        ? 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:border-r-[5px]'
                                        : 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-r-[5px] hover:text-[#007bff]'
                                }
                            >
                                Area
                            </a>
                        </li>
                        <li className="mb-4">
                            <a
                                href="#"
                                onClick={() => settenanttab('5')}
                                className={
                                    tenanttab === '5'
                                        ? 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:border-r-[5px]'
                                        : 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-r-[5px] hover:text-[#007bff]'
                                }
                            >
                                Domain
                            </a>
                        </li>
                    </ul>
                </nav>
            </div>
            <div className='w-4/5'>
                {tenanttab == '1' && <TenantForm />}
                {tenanttab == '2' && <TenantAddressForm />}
                {tenanttab == '3' && <TenantLocationForm />}
                {tenanttab == '4' && <TenantAreaForm />}
                {tenanttab == '5' && <TenantDomainForm />}
            </div>
        </div>
    );
};


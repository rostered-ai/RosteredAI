/* eslint-disable prettier/prettier */
/* eslint-disable tailwindcss/no-custom-classname */
import * as React from 'react';
import { useState } from 'react';

import { StaffAvailabilityForm } from '@/features/auth/components/staff-components/staffavailability';
import { StaffContactForm } from '@/features/auth/components/staff-components/staffcontact';
import { StaffDetailsForm } from '@/features/auth/components/staff-components/staffdetails';
import { StaffUserForm } from '@/features/auth/components/staff-components/staffuser';




export const StaffSubSidebarForm = () => {
    const [stafftab, setstafftab] = useState('1');

    return (
        <div className="container mx-auto flex p-0">
            {/* Sidebar / Navbar */}
            <div className="w-1/5">
                <nav className="flex-1 space-x-4 pt-4">
                    <ul>
                        <li className="mb-4">
                            <a
                                href="#"
                                onClick={() => setstafftab('1')}
                                className={
                                    stafftab === '1'
                                        ? 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:border-r-[5px]'
                                        : 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-r-[5px] hover:text-[#007bff]'
                                }
                            >
                                User
                            </a>
                        </li>
                        <li className="mb-4">
                            <a
                                href="#"
                                onClick={() => setstafftab('2')}
                                className={
                                    stafftab === '2'
                                        ? 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:border-r-[5px]'
                                        : 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-r-[5px] hover:text-[#007bff]'
                                }
                            >
                                Staff
                            </a>
                        </li>
                        <li className="mb-4">
                            <a
                                href="#"
                                onClick={() => setstafftab('3')}
                                className={
                                    stafftab === '3'
                                        ? 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:border-r-[5px]'
                                        : 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-r-[5px] hover:text-[#007bff]'
                                }
                            >
                                Availability
                            </a>
                        </li>
                        <li className="mb-4">
                            <a
                                href="#"
                                onClick={() => setstafftab('4')}
                                className={
                                    stafftab === '4'
                                        ? 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:border-r-[5px]'
                                        : 'block border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-r-[5px] hover:text-[#007bff]'
                                }
                            >
                                Contact
                            </a>
                        </li>
                    </ul>
                </nav>
            </div>
            <div className='w-4/5'>
                {stafftab == '1' && <StaffUserForm />}
                {stafftab == '2' && <StaffDetailsForm />}
                {stafftab == '3' && <StaffAvailabilityForm />}
                {stafftab == '4' && <StaffContactForm />}
            </div>
        </div>
    );
};


/* eslint-disable prettier/prettier */
/* eslint-disable tailwindcss/no-custom-classname */
import * as React from 'react';
import { useState } from 'react';

import { StaffAvailabilityListForm } from '@/features/auth/components/staff-components/staffavailabilitylist';
import { StaffContactList } from '@/features/auth/components/staff-components/staffcontactlist';
import { StaffSubSidebarForm } from '@/features/auth/components/staff-components/staffsidebar';



export const StaffRegisterForm = () => {
    const [stafftoptab, setstafftoptab] = useState('1');

    return (
        <div>
            <div className="flex p-3 pl-1">
                {/* Sidebar / Navbar */}
                <div className="w-108">
                    <nav className="flex space-x-4">
                        <a
                            href="#"
                            onClick={() => setstafftoptab('1')}
                            className={
                                stafftoptab == '1'
                                    ? 'block border-b-4 border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:bg-gray-200'
                                    : 'block border-b-4 border-transparent bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-b-[#077bff] hover:text-[#007bff]'
                            }
                        >
                            User
                        </a>
                        <a
                            href="#"
                            onClick={() => setstafftoptab('2')}
                            className={
                                stafftoptab == '2'
                                    ? 'block border-b-4 border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:bg-gray-200'
                                    : 'block border-b-4 border-transparent bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-b-[#077bff] hover:text-[#007bff]'
                            }
                        >
                            Availability
                        </a>
                        <a
                            href="#"
                            onClick={() => setstafftoptab('3')}
                            className={
                                stafftoptab == '3'
                                    ? 'block border-b-4 border-[#077bff] bg-gray-100 px-4 py-2 text-sm text-[#007bff] transition-all hover:bg-gray-200'
                                    : 'block border-b-4 border-transparent bg-gray-100 px-4 py-2 text-sm text-black transition-all hover:border-b-[#077bff] hover:text-[#007bff]'
                            }
                        >
                            Contact
                        </a>
                    </nav>
                </div>
            </div>
            <hr className="m-1 border-t-2 border-blue-500" />
            <div>
                {stafftoptab == '1' && <StaffSubSidebarForm />}
                {stafftoptab == '2' && < StaffAvailabilityListForm />}
                {stafftoptab == '3' && <StaffContactList />}
            </div>
        </div>
    );
};

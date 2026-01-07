/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable prettier/prettier */
import React, { useState } from 'react';

import { StaffContactForm } from '@/features/auth/components/staff-components/staffcontact';

export const StaffContactList = () => {
  const [showComponent, setShowComponent] = useState(false);
  const handleClick = () => {
    setShowComponent(true); // Set state to true when the button is clicked
  };
  return (
    <div className="container mx-auto flex p-0">
      <div className="w-full">
        {showComponent && <StaffContactForm />}

        <div className="m-2 flex justify-end">
          <button
            type="button"
            onClick={handleClick}
            className="focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-green-700 hover:bg-green-700 hover:text-white focus:outline-none"
          >
            Add Emergency Contact
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full rounded-lg bg-white text-sm shadow-lg">
            <thead>
              <tr className="bg-blue-500 text-white">
                <th className="px-6 py-3 text-left">#</th>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">Phone</th>
                <th className="px-6 py-3 text-left">Mobile</th>
                <th className="px-6 py-3 text-left">Email</th>
                <th className="px-6 py-3 text-left">Relation</th>
                <th className="px-6 py-3 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="text-gray-700">
              <tr className="border-b">
                <td className="px-6 py-4">1</td>
                <td className="px-6 py-4">John</td>
                <td className="px-6 py-4">+1-6537485735</td>
                <td className="px-6 py-4">+1-6537485735</td>
                <td className="px-6 py-4">john@xyz.com</td>
                <td className="px-6 py-4">employee</td>
                <td className="px-6 py-4 text-center">
                  <a
                    href="#"
                    className="focus:shadow-outline rounded border-2 bg-white p-1 font-bold text-blue-700 hover:bg-blue-700 hover:text-white focus:outline-none"
                  >
                    Edit
                  </a>
                  <a
                    href="#"
                    className="focus:shadow-outline ml-2 rounded border-2 bg-white p-1 font-bold text-red-700 hover:bg-red-700 hover:text-white focus:outline-none"
                  >
                    Delete
                  </a>
                </td>
              </tr>

              <tr className="border-b bg-gray-50">
                <td className="px-6 py-4">1</td>
                <td className="px-6 py-4">stellla</td>
                <td className="px-6 py-4">+1-4556655656</td>
                <td className="px-6 py-4">+1-4556655656</td>
                <td className="px-6 py-4">stella@xyz.com</td>
                <td className="px-6 py-4">employee</td>
                <td className="px-6 py-4 text-center">
                  <a
                    href="#"
                    className="focus:shadow-outline rounded border-2 bg-white p-1 font-bold text-blue-700 hover:bg-blue-700 hover:text-white focus:outline-none"
                  >
                    Edit
                  </a>
                  <a
                    href="#"
                    className="focus:shadow-outline ml-2 rounded border-2 bg-white p-1 font-bold text-red-700 hover:bg-red-700 hover:text-white focus:outline-none"
                  >
                    Delete
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable prettier/prettier */
import React, { useState } from 'react';

import { StaffAvailabilityForm } from '@/features/auth/components/staff-components/staffavailability';

export const StaffAvailabilityListForm = () => {
  const [showComponent, setShowComponent] = useState(false);
  const handleClick = () => {
    setShowComponent(true); // Set state to true when the button is clicked
  };
  return (
    <div className="container mx-auto flex p-0">
      <div className="w-full">
        {showComponent && <StaffAvailabilityForm />}

        <div className="m-2 flex justify-end">
          <button
            type="button"
            onClick={handleClick}
            className="focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-green-700 hover:bg-green-700 hover:text-white focus:outline-none"
          >
            Add Staff Availability
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full rounded-lg bg-white text-sm shadow-lg">
            <thead>
              <tr className="bg-blue-500 text-white">
                <th className="px-6 py-3 text-left">#</th>
                <th className="px-6 py-3 text-left">Available Location Name</th>
                <th className="px-6 py-3 text-left">
                  Available Location Post Code
                </th>
                <th className="px-6 py-3 text-left">
                  Monday Available From - To
                </th>
                <th className="px-6 py-3 text-left">
                  Tuesday Available From - To
                </th>
                <th className="px-6 py-3 text-left">
                  Wednesday Available From - To
                </th>
                <th className="px-6 py-3 text-left">
                  Thursday Available From - To
                </th>
                <th className="px-6 py-3 text-left">
                  Friday Available From - To
                </th>
                <th className="px-6 py-3 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="text-gray-700">
              <tr className="border-b">
                <td className="px-6 py-4">1</td>
                <td className="px-6 py-4">California</td>
                <td className="px-6 py-4">450201</td>
                <td className="px-6 py-4">10:00 AM - 01:00 PM</td>
                <td className="px-6 py-4">10:30 AM - 02:00 PM</td>
                <td className="px-6 py-4">11:00 AM - 03:00 PM</td>
                <td className="px-6 py-4">11:30 AM - 04:00 PM</td>
                <td className="px-6 py-4">09:00 AM - 05:00 PM</td>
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

              <tr className="border-b">
                <td className="px-6 py-4">1</td>
                <td className="px-6 py-4">New York</td>
                <td className="px-6 py-4">452105</td>
                <td className="px-6 py-4">11:30 AM - 06:00 PM</td>
                <td className="px-6 py-4">11:00 AM - 05:00 PM</td>
                <td className="px-6 py-4">10:30 AM - 04:00 PM</td>
                <td className="px-6 py-4">10:00 AM - 03:00 PM</td>
                <td className="px-6 py-4">09:30 AM - 02:00 PM</td>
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

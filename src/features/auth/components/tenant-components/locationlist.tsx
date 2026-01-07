/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable prettier/prettier */
import React, { useState } from 'react';

import { TenantLocationForm } from './location';

export const TenantLocationListForm = () => {
  const [showComponent, setShowComponent] = useState(false);
  const handleClick = () => {
    setShowComponent(true); // Set state to true when the button is clicked
  };
  return (
    <div className="container mx-auto flex p-0">
      <div className="w-full">
        {showComponent && <TenantLocationForm />}
        <div className="m-2 flex justify-end">
          <button
            type="button"
            onClick={handleClick}
            className="focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-green-700 hover:bg-green-700 hover:text-white focus:outline-none"
          >
            Add Location
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full rounded-lg bg-white text-sm shadow-lg">
            <thead>
              <tr className="bg-blue-500 text-white">
                <th className="px-6 py-3 text-left">#</th>
                <th className="px-6 py-3 text-left">Location Name</th>
                <th className="px-6 py-3 text-left">
                  Address - City - Postcode - State
                </th>
                <th className="px-6 py-3 text-left">Country</th>
                <th className="px-6 py-3 text-left">Phone</th>
                <th className="px-6 py-3 text-left">Location Capacity</th>
                <th className="px-6 py-3 text-left">Industry</th>
                <th className="px-6 py-3 text-left">Contact Name</th>
                <th className="px-6 py-3 text-left">Contact Email</th>
                <th className="px-6 py-3 text-left">Contact Phone</th>
                <th className="px-6 py-3 text-left">Action</th>
              </tr>
            </thead>

            <tbody className="text-gray-700">
              <tr className="border-b">
                <td className="px-6 py-4">1</td>
                <td className="px-6 py-4">LA1</td>
                <td className="px-6 py-4">12,LA - 38264</td>
                <td className="px-6 py-4">USA</td>
                <td className="px-6 py-4">+1-6537485735</td>
                <td className="px-6 py-4">100</td>
                <td className="px-6 py-4">technology</td>
                <td className="px-6 py-4">John</td>
                <td className="px-6 py-4">John@xyz.com</td>
                <td className="px-6 py-4">+1-6537485735</td>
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
                <td className="px-6 py-4">2</td>
                <td className="px-6 py-4">NY2</td>
                <td className="px-6 py-4">25, New York - 45612</td>
                <td className="px-6 py-4">USA</td>
                <td className="px-6 py-4">+1-7634879324</td>
                <td className="px-6 py-4">200</td>
                <td className="px-6 py-4">Logistic</td>
                <td className="px-6 py-4">Stella</td>
                <td className="px-6 py-4">Stell@abc.com</td>
                <td className="px-6 py-4">+1-7634879324</td>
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

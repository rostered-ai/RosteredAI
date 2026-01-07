/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable prettier/prettier */

import React, { useState } from 'react';
import DatePicker from 'react-datepicker';

import 'react-datepicker/dist/react-datepicker.css';

import TimePickerValue from './staffavailabletimepicker';

export const StaffAvailabilityForm = () => {
  const [selectedHiredDate, setSelectedHiredDate] = useState<Date | null>(null);
  const [selectedTerminatedDate, setSelectedTerminatedDate] =
    useState<Date | null>(null);
  const [selectedOnLeaveDate, setSelectedOnLeaveDate] = useState<Date | null>(
    null,
  );

  const [Availabilitiesss, setAvailability] = useState([{}]);

  //const [timeToMonday, setTimeToMonday] = useState('18:00');
  //const [timeFromTuesday, setTimeFromTuesday] = useState('10:00');
  //const [timeToTuesday, setTimeToTuesday] = useState('18:00');

  // Function to add a new address form block
  const addAvailability = () => {
    setAvailability([...Availabilitiesss, { id: Date.now() }]);
  };
  const [staffCategory, setStaffCategory] = useState('');

  const handleChange = (event: any) => {
    setStaffCategory(event.target.value);
  };

  // Function to remove an address form block by ID
  const removeAvailability = (id: any) => {
    setAvailability(
      Availabilitiesss.filter((Availability: any) => Availability.id !== id),
    );
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="mb-4 text-2xl font-bold">Staff Availability</h1>
      <div className="mx-3 flex justify-end">
        <button
          type="button"
          name="Add Availability"
          onClick={addAvailability}
          className="focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-green-700 hover:bg-green-700 hover:text-white focus:outline-none"
        >
          Add Availability
        </button>
      </div>
      <form>
        {/* Render each address block */}
        {Availabilitiesss.map((Availability: any, index: any) => (
          <div
            // eslint-disable-next-line tailwindcss/no-custom-classname
            className="address-group mb-4"
            key={Availability.id}
            id={`AvailabilityGroup${Availability.id}`}
          >
            {index > 0 && <hr className="mb-2" />}
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Staff Availability {index + 1}
              </h2>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => removeAvailability(Availability.id)}
                  className={
                    index == 0
                      ? 'hidden'
                      : 'focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-red-700 hover:bg-red-700 hover:text-white focus:outline-none'
                  }
                >
                  Remove
                </button>
              </div>
            </div>
            <div className="mb-6 grid gap-6 md:grid-cols-2">
              <div>
                <label
                  htmlFor="availablelocationname"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Available Location Name
                </label>
                <input
                  type="text"
                  id="availablelocationname"
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                  placeholder="Enter Available Location Name"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="availablelocationpostcode"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Available Location Post Code
                </label>
                <input
                  type="text"
                  id="availablelocationpostcode"
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                  placeholder="Enter Available Location Post Code"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="staffemail"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Email address
                </label>
                <input
                  type="email"
                  id="staffemail"
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                  placeholder="Enter Email Address"
                  required
                />
              </div>
              <div className="flex flex-col">
                <div className="flex space-x-0">
                  {' '}
                  {/* Use flex for horizontal layout */}
                  <div className="mr-3 w-1/2">
                    {' '}
                    {/* First DatePicker */}
                    <label
                      htmlFor="fromDate"
                      className="mb-2 block text-sm font-medium text-gray-900"
                    >
                      From Date
                    </label>
                    <DatePicker
                      selected={selectedHiredDate}
                      onChange={(date) => setSelectedHiredDate(date)}
                      dateFormat="MMMM d, yyyy"
                      placeholderText="Select From Date"
                      className="block w-52    rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div className="ml-3 mr-0 w-1/2">
                    {' '}
                    {/* Second DatePicker */}
                    <label
                      htmlFor="toDate"
                      className="mb-2 block text-sm font-medium text-gray-900"
                    >
                      To Date
                    </label>
                    <DatePicker
                      selected={selectedTerminatedDate}
                      onChange={(date) => setSelectedTerminatedDate(date)}
                      dateFormat="MMMM d, yyyy"
                      placeholderText="Select To date"
                      className="block w-52 rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
              <div className="flex flex-col">
                <div className="flex space-x-0">
                  {' '}
                  {/* Use flex for horizontal layout */}
                  <div className="mr-3 w-1/2">
                    {' '}
                    {/* First DatePicker */}
                    <label
                      htmlFor="availableonleave"
                      className="mb-2 block text-sm font-medium text-gray-900"
                    >
                      Available On Leave
                    </label>
                    <DatePicker
                      selected={selectedOnLeaveDate}
                      onChange={(date) => setSelectedOnLeaveDate(date)}
                      dateFormat="MMMM d, yyyy"
                      placeholderText="Select On Leave Date"
                      className="block w-52    rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div className="ml-3 mr-0 w-1/2">
                    {' '}
                    {/* Second DatePicker */}
                    <label
                      htmlFor="toDate"
                      className="mb-2 block text-sm font-medium text-gray-900"
                    >
                      Available On Leave Type
                    </label>
                    <select
                      value={staffCategory}
                      onChange={handleChange}
                      className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Leave Type</option>
                      <option value="PL">Paid Leave</option>
                      <option value="UL">Unpaid Leave</option>
                      <option value="CL">Casual Leave</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            <TimePickerValue />
          </div>
        ))}
        <div className="flex justify-end space-x-2">
          <button
            className="focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-blue-700 hover:bg-blue-700 hover:text-white focus:outline-none"
            type="submit"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};

/* eslint-disable prettier/prettier */
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import dayjs, { Dayjs } from 'dayjs';
import React, { useState } from 'react';

function MyTimePicker() {
  const [value, setValue] = useState<Dayjs | null>(dayjs());

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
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
              Monday Available From
            </label>
            <TimePicker
              value={value}
              onChange={(newValue) => setValue(newValue)}
              className="block w-52 rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div className="mr-0 w-1/2">
            {' '}
            {/* First DatePicker */}
            <label
              htmlFor="fromDate"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Monday Available To
            </label>
            <TimePicker
              value={value}
              onChange={(newValue) => setValue(newValue)}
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
              htmlFor="fromDate"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Tuesday Available From
            </label>
            <TimePicker
              value={value}
              onChange={(newValue) => setValue(newValue)}
              className="block w-52 rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div className="ml-3 mr-0 w-1/2">
            {' '}
            {/* First DatePicker */}
            <label
              htmlFor="fromDate"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Tuesday Available To
            </label>
            <TimePicker
              value={value}
              onChange={(newValue) => setValue(newValue)}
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
              htmlFor="fromDate"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Wednesday Available From
            </label>
            <TimePicker
              value={value}
              onChange={(newValue) => setValue(newValue)}
              className="block w-52 rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div className="ml-3 mr-0 w-1/2">
            {' '}
            {/* First DatePicker */}
            <label
              htmlFor="fromDate"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Wednesday Available To
            </label>
            <TimePicker
              value={value}
              onChange={(newValue) => setValue(newValue)}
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
              htmlFor="fromDate"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Thursday Available From
            </label>
            <TimePicker
              value={value}
              onChange={(newValue) => setValue(newValue)}
              className="block w-52 rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div className="ml-3 mr-0 w-1/2">
            {' '}
            {/* First DatePicker */}
            <label
              htmlFor="fromDate"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Thursday Available To
            </label>
            <TimePicker
              value={value}
              onChange={(newValue) => setValue(newValue)}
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
              htmlFor="fromDate"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Friday Available From
            </label>
            <TimePicker
              value={value}
              onChange={(newValue) => setValue(newValue)}
              className="block w-52 rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div className="ml-3 mr-0 w-1/2">
            {' '}
            {/* First DatePicker */}
            <label
              htmlFor="fromDate"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Friday Available To
            </label>
            <TimePicker
              value={value}
              onChange={(newValue) => setValue(newValue)}
              className="block w-52 rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>
    </LocalizationProvider>
  );
}

export default MyTimePicker;

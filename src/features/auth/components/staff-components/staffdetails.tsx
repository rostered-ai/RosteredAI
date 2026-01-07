/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable prettier/prettier */
import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css"; // Datepicker styles

export const StaffDetailsForm = () => {
    const [selectedHiredDate, setSelectedHiredDate] = useState<Date | null>(null);
    const [selectedTerminatedDate, setSelectedTerminatedDate] = useState<Date | null>(null);
    const [staffCategory, setStaffCategory] = useState('0');

    const handleChange = (event: any) => {
        setStaffCategory(event.target.value);
    };
    return (
        <div className="container mx-auto p-6">
            <h1 className="mb-4 text-2xl font-bold">Staff Details</h1>

            <form>
                <div className="mb-6 grid gap-6 md:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-900">
                            Tenant
                        </label>
                        <select
                            value={staffCategory}
                            onChange={handleChange}
                            className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500" required>
                            <option value="ABCD">Select Tenant</option>
                            <option value="ABCD">ABCD</option>
                            <option value="PQRS">PQRS</option>
                            <option value="WXYZ">WXYZ</option>
                        </select>
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-900">
                            Staff Category
                        </label>
                        <select
                            className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500" required>
                            <option value="0">Select Staff Category</option>
                            <option value="P">Permanent</option>
                            <option value="C">Casual</option>
                        </select>
                    </div>

                    <div className="flex flex-col">
                        <div className="flex space-x-0"> {/* Use flex for horizontal layout */}
                            <div className="mr-3 w-1/2"> {/* First DatePicker */}
                                <label htmlFor="startDate" className="mb-2 block text-sm font-medium text-gray-900">
                                    Hired On
                                </label>
                                <DatePicker
                                    selected={selectedHiredDate}
                                    onChange={(date) => setSelectedHiredDate(date)}
                                    dateFormat="MMMM d, yyyy"
                                    placeholderText="Select Hired date"
                                    className="block w-52    rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                            <div className="ml-3 mr-0 w-1/2"> {/* Second DatePicker */}
                                <label htmlFor="endDate" className="mb-2 block text-sm font-medium text-gray-900">
                                    Terminated On
                                </label>
                                <DatePicker
                                    selected={selectedTerminatedDate}
                                    onChange={(date) => setSelectedTerminatedDate(date)}
                                    dateFormat="MMMM d, yyyy"
                                    placeholderText="Select Terminated date"
                                    className="block w-52 rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    </div>


                    <div className='hidden'>
                        <label className="mb-2 block text-sm font-medium text-gray-900">
                            Country
                        </label>
                        <select
                            className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                            required
                        >

                            <option value="AU" selected>Australia</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-900">
                            State
                        </label>
                        <select
                            className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                            required
                        >
                            <option value="" disabled selected>
                                Select State
                            </option>
                            <option value="US">United States</option>
                            <option value="CA">Canada</option>
                            <option value="FR">France</option>
                            <option value="DE">Germany</option>
                        </select>
                    </div>
                    {/* Address 1 */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-900">
                            Address 1
                        </label>
                        <input
                            type="text"
                            className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                            placeholder="Enter Address 1"
                            required
                        />
                    </div>

                    {/* Address 2 */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-900">
                            Address 2
                        </label>
                        <input
                            type="text"
                            className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                            placeholder="Enter Address 2"
                            required
                        />
                    </div>

                    {/* City */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-900">
                            City / Suburb
                        </label>
                        <input
                            type="text"
                            className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                            placeholder="Enter City / Suburb"
                            required
                        />
                    </div>



                    {/* Zip Code */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-900">
                            Post Code
                        </label>
                        <input
                            type="text"
                            className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                            placeholder="Enter Post Code"
                            required
                        />
                    </div>
                </div>


                <div className="flex justify-end space-x-2">
                    <button
                        className="focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-blue-700 hover:bg-blue-700 hover:text-white focus:outline-none"
                        type="submit"
                    >
                        Submit
                    </button>
                </div>
            </form >
        </div >
    );
};

/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable prettier/prettier */
import React, { useState } from 'react';

export const TenantLocationForm = () => {
    const [locations, setlocations] = useState([{}]);

    // Function to add a new address form block
    const addlocation = () => {

        setlocations([...locations, { id: Date.now() }]);
    };

    // Function to remove an address form block by ID
    const removelocations = (id: any) => {
        setlocations(locations.filter((location: any) => location.id !== id));
    };

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-2xl font-bold">Business Location</h1>
            <div className="mx-3 flex justify-end">
                <button
                    type="button"
                    onClick={addlocation}
                    className="focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-green-700 hover:bg-green-700 hover:text-white focus:outline-none"
                >
                    Add Location
                </button>
            </div>
            {/* Form */}
            <form className="mb-4 rounded bg-white px-8 pb-8 pt-6 shadow-md">
                <div id="locationFields">
                    {locations.map((location: any, index: any) => (

                        <div
                            // eslint-disable-next-line tailwindcss/no-custom-classname
                            className="address-group mb-4"
                            key={location.id}
                            id={`addressGroup${location.id}`}
                        >
                            {index > 0 && <hr className='mb-3' />}
                            <div className="mb-2 flex items-center justify-between">
                                <h2 className="text-lg font-semibold">Location {index + 1}</h2>
                                <div className='flex space-x-2'>
                                    <button
                                        type="button"
                                        onClick={() => removelocations(location.id)}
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
                                        htmlFor="locationname"
                                        className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                                    >
                                        Location Name
                                    </label>
                                    <input
                                        type="text"
                                        id="locationname"
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                                        placeholder="Enter Location Name"
                                        required
                                    />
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

                                {/* Phone Number 1 */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-900">
                                        Location Capacity
                                    </label>
                                    <input
                                        type="tel"
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Enter Location Capacity"
                                        required
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="industry"
                                        className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                                    >
                                        Industry
                                    </label>
                                    <input
                                        type="text"
                                        id="industry"
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                                        placeholder="Enter Industry Name"
                                        required
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="contactpersonname"
                                        className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                                    >
                                        Contact Person Name
                                    </label>
                                    <input
                                        type="text"
                                        id="contactpersonname"
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                                        placeholder="Enter Contact Person Name"
                                        required
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="contactpersonemail"
                                        className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                                    >
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        id="contactpersonemail"
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                                        placeholder="Enter Contact Person Email Address"
                                        required
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="contactpersonphone"
                                        className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                                    >
                                        Phone number
                                    </label>
                                    <input
                                        type="tel"
                                        id="contactpersonphone"
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                                        placeholder="Enter Contact Person Phone number"
                                        pattern="[0-9]{3}-[0-9]{2}-[0-9]{3}"
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                {/* Add Address Button */}
                <div className="flex justify-end space-x-2" >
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

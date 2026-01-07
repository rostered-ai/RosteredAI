/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable prettier/prettier */
import React, { useState } from 'react';


export const TenantAreaForm = () => {
    const [areas, setAreas] = useState([{ id: 1 }]); // Initialize with one area

    //Function to add a new area
    const addArea = () => {
        setAreas([...areas, { id: areas.length + 1 }]);
    };

    //Function to remove an area by its ID
    const removeArea = (id: any) => {
        setAreas(areas.filter((area) => area.id !== id));
    };

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-2xl font-bold">Area</h1>
            <div className="mx-3 flex justify-end">
                <button
                    type="button"
                    onClick={addArea}
                    className="focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-green-700 hover:bg-green-700 hover:text-white focus:outline-none"
                >
                    Add Area
                </button>
            </div>
            {/* Form */}
            <form className="mb-4 rounded bg-white px-8 pb-8 pt-6 shadow-md">
                <div id="areaFields">
                    {areas.map((area: any, index: any) => (
                        <div
                            // eslint-disable-next-line tailwindcss/no-custom-classname
                            className="address-group mb-4"
                            key={area.id}
                            id={`areaGroup${area.id}`}
                        >
                            {index > 0 && <hr className='mb-3' />}
                            <div className="mb-2 flex items-center justify-between">
                                <h2 className="text-lg font-semibold">Area {index + 1}</h2>
                                <div className='flex space-x-2'>
                                    <button
                                        type="button"
                                        onClick={() => removeArea(area.id)}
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
                                {/* Tenant Address Dropdown */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-900">
                                        Tenant Location
                                    </label>
                                    <select
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                                        required
                                    >
                                        <option value="" disabled selected>
                                            Select Tenant Location
                                        </option>
                                        <option value="US">United States</option>
                                        <option value="CA">Canada</option>
                                        <option value="FR">France</option>
                                        <option value="DE">Germany</option>
                                    </select>
                                </div>

                                {/* Area Name */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-900">
                                        Area Name
                                    </label>
                                    <input
                                        type="text"
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Enter Area Name"
                                        required
                                    />
                                </div>

                                {/* Area Capacity */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-900">
                                        Area Capacity
                                    </label>
                                    <input
                                        type="text"
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Enter Area Capacity"
                                        required
                                    />
                                </div>
                                {/* Compliance Ratio */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-900">
                                        Staff Compliance Ratio
                                    </label>
                                    <input
                                        type="text"
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Enter Staff Compliance Ratio"
                                        required
                                    />
                                </div>

                            </div>

                        </div>
                    ))}
                </div>
                {/* Add Area Button */}
                < div className="flex justify-end space-x-2" >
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


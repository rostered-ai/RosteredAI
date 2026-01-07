/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable prettier/prettier */
import React, { useState } from 'react';

import { TenantAreaForm } from './area';


export const TenantAreaListForm = () => {
    const [showComponent, setShowComponent] = useState(false);
    const handleClick = () => {
        setShowComponent(true); // Set state to true when the button is clicked
    };
    return (
        <div className="container mx-auto flex p-0">
            <div className='w-full'>
                {showComponent && <TenantAreaForm />}
                <div className="m-2 flex justify-end">
                    <button
                        type="button"
                        onClick={handleClick}
                        className="focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-green-700 hover:bg-green-700 hover:text-white focus:outline-none"
                    >
                        Add Area
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full rounded-lg bg-white text-sm shadow-lg">

                        <thead>
                            <tr className="bg-blue-500 text-white">
                                <th className="px-6 py-3 text-left">#</th>
                                <th className="px-6 py-3 text-left">Location</th>
                                <th className="px-6 py-3 text-left">Area Name</th>
                                <th className="px-6 py-3 text-left">Area Capacity</th>
                                <th className="px-6 py-3 text-left">Staff Compliance Ratio</th>
                                <th className="px-6 py-3 text-left">Action</th>
                            </tr>
                        </thead>


                        <tbody className="text-gray-700">

                            <tr className="border-b">
                                <td className="px-6 py-4">1</td>
                                <td className="px-6 py-4">LA</td>
                                <td className="px-6 py-4">Los Angeles</td>
                                <td className="px-6 py-4">100</td>
                                <td className="px-6 py-4">50%</td>
                                <td className="px-6 py-4 text-center">
                                    <a href="#" className="focus:shadow-outline rounded border-2 bg-white p-1 font-bold text-blue-700 hover:bg-blue-700 hover:text-white focus:outline-none">Edit</a>
                                    <a href="#" className="focus:shadow-outline ml-2 rounded border-2 bg-white p-1 font-bold text-red-700 hover:bg-red-700 hover:text-white focus:outline-none">Delete</a>
                                </td>
                            </tr>


                            <tr className="border-b bg-gray-50">
                                <td className="px-6 py-4">2</td>
                                <td className="px-6 py-4">NY</td>
                                <td className="px-6 py-4">New York</td>
                                <td className="px-6 py-4">200</td>
                                <td className="px-6 py-4">66%</td>
                                <td className="px-6 py-4 text-center">
                                    <a href="#" className="focus:shadow-outline rounded border-2 bg-white p-1 font-bold text-blue-700 hover:bg-blue-700 hover:text-white focus:outline-none">Edit</a>
                                    <a href="#" className="focus:shadow-outline ml-2 rounded border-2 bg-white p-1 font-bold text-red-700 hover:bg-red-700 hover:text-white focus:outline-none">Delete</a>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div >
    );
};


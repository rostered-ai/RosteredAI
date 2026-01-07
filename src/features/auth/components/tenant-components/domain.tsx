/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable prettier/prettier */
import React, { useState } from 'react';
import Switch from "react-switch";

export const TenantDomainForm = () => {
    const [isOn, setIsOn] = useState(false);

    // Function to handle switch toggle
    const handleToggle = () => {
        setIsOn(!isOn);
    };

    return (
        <div className="container mx-auto p-6">
            <h1 className="mb-4 text-2xl font-bold">Domain</h1>
            <form>
                <div className="mb-6">
                    <label htmlFor="googleauthkey" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Google Auth Key</label>
                    <input type="text" id="googleauthkey" className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                        placeholder="Enter Google Auth Key" required />
                </div>
                <div className="mb-6">
                    <label htmlFor="microsoftsecretkey" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Microsoft Secret Key</label>
                    <input type="text" id="microsoftsecretkey" className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                        placeholder="Enter Microsoft Secret Key" required />
                </div>
                <div className="mb-6">
                    <label htmlFor="domainname" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Domain Name</label>
                    <input type="text" id="domainname" className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                        placeholder="Enter Domain Name" required />
                </div>
                <div className="mb-6">
                    <label htmlFor="apikey" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">API Key</label>
                    <input type="text" id="apikey" className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                        placeholder="Enter API Key" required />
                </div>
                <div className="mb-6">
                    <label htmlFor="issocialmedialogin" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Social Media Login</label>
                    <Switch
                        onChange={handleToggle}
                        checked={isOn}
                        onColor="#4ade80"    // Tailwind's green-400
                        offColor="#f87171"   // Tailwind's red-400
                        checkedIcon={
                            <div className="flex h-full items-center justify-center text-sm font-bold text-white">
                                On
                            </div>
                        }
                        uncheckedIcon={
                            <div className="flex h-full items-center justify-center text-sm font-bold text-white">
                                Off
                            </div>
                        }
                    />
                </div>

                <div className="flex justify-end space-x-2" >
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

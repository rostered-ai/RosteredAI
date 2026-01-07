/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable prettier/prettier */
import React, { useState } from 'react';

export const StaffContactForm = () => {
  const [contactss, setContacts] = useState([{}]);

  // Function to add a new address form block
  const addContacts = () => {
    setContacts([...contactss, { id: Date.now() }]);
  };

  // Function to remove an address form block by ID
  const removeContacts = (id: any) => {
    setContacts(contactss.filter((contacts: any) => contacts.id !== id));
  };
  return (
    <div className="container mx-auto p-6">
      <h1 className="mb-4 text-2xl font-bold">Emergency Contact Details</h1>
      <div className="mx-3 flex justify-end">
        <button
          type="button"
          onClick={addContacts}
          className="focus:shadow-outline ml-2 rounded border-2 bg-white px-4 py-2 font-bold text-green-700 hover:bg-green-700 hover:text-white focus:outline-none"
        >
          Add Emergency Contacts
        </button>
      </div>
      <form>
        {/* Render each address block */}
        {contactss.map((Contacts: any, index: any) => (
          <div
            // eslint-disable-next-line tailwindcss/no-custom-classname
            className="address-group mb-4"
            key={Contacts.id}
            id={`contactGroup${Contacts.id}`}
          >
            {index > 0 && <hr className="mb-2" />}
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Emergency Contact {index + 1}
              </h2>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => removeContacts(Contacts.id)}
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
                  htmlFor="contactname"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Contact name
                </label>
                <input
                  type="text"
                  id="contactname"
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                  placeholder="Enter Contact name"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="contactphone"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Phone number
                </label>
                <input
                  type="tel"
                  id="contactphone"
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                  placeholder="Enter Contact Phone number"
                  pattern="[0-9]{3}-[0-9]{2}-[0-9]{3}"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="contactmobile"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Mobile number
                </label>
                <input
                  type="tel"
                  id="contactmobile"
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                  placeholder="Enter Contact Mobile number"
                  pattern="[0-9]{3}-[0-9]{2}-[0-9]{3}"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="contactemail"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Email address
                </label>
                <input
                  type="email"
                  id="contactemail"
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                  placeholder="Enter Contact Email Address"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-900">
                  Contact Relation
                </label>
                <select
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                  required
                >
                  <option value="" selected>
                    Select Relation
                  </option>
                  <option value="ABCD">ABCD</option>
                  <option value="PQRS">PQRS</option>
                  <option value="WXYZ">WXYZ</option>
                </select>
              </div>
            </div>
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

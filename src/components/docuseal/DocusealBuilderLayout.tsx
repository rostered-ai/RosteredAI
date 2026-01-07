import React from 'react';
import { DocusealBuilder } from '@docuseal/react';

interface DocusealBuilderLayoutProps {
  token: string;
  previewMode?: boolean;
  hideSideBar?: boolean;
  onLoad?: (e: any) => void;
  onChange?: (e: any) => void;
}

const DocusealBuilderLayout: React.FC<DocusealBuilderLayoutProps> = ({
  token,
  previewMode = false,
  hideSideBar = false,
  onLoad,
  onChange,
}) => {
  return (
    <DocusealBuilder
      token={token}
      host={import.meta.env.VITE_DOCUSEAL_HOST}
      autosave={false}
      withRecipientsButton={false}
      withUploadButton={false}
      withSendButton={false}
      withTitle={false}
      withDocumentsList={false}
      withSignYourselfButton={false}
      previewMode={previewMode}
      onLoad={onLoad}
      onChange={onChange}
      customCss={`
        ${
          hideSideBar
            ? `
            #fields_list_container { 
              display: none !important; 
            }
            #pdf_container, #pdf_viewer, #docuseal_builder {
              width: 100% !important;
              max-width: 100% !important;
              margin: 0 auto !important;
            }
            #docuseal_builder .flex { 
              display: block !important; 
            }
            .ds .h-full .mx-auto {
              padding-left: 0 !important;
            }
            .ds .h-full .mx-auto #pages_container {
              margin-top: 0 !important;
              padding-top: 0 !important;
            }
            .ds .h-full .mx-auto #pages_container div div div.relative  {
              margin-bottom: 0 !important;
            }
            .ds .h-full .mx-auto #pages_container div div div.relative:before  {
              border-width: 0 !important;
            }
            `
            : ''
        }
        #title_container {
          display: none
        }
        #field-types-grid.fields-grid {
          gap:15px
        }
        #field-types-grid .field-type-button {
          display: block;
          width: 91px;
          height: 64px;
          border: 1px solid #e6f7fd;
          border-radius: 7px;
        }
        #field-types-grid .field-type-button .items-center svg {
          stroke: #01ADEF !important; 
          fill: none;
        }
        #field-types-grid .field-type-button .items-center {
          width: 77px;
          padding: 0;
          font-family: DM Sans, sans-serif;
        }
        #field-types-grid .field-type-button .items-console {
          position: absolute;
          width: 14px;
          right: 0;
          top: 0;
          left: unset;
          background: #e6f7fd;
          border-top-right-radius: 7px;
          border-bottom-right-radius: 7px;
        }
        #pages_container .roles-dropdown ul.dropdown-content li,
        #pages_container .field-types-dropdown ul li a,
        #fields_list_container .roles-dropdown ul.dropdown-content li,
        #fields_list_container .field-types-dropdown ul li a {
          margin-bottom: 8px;
        }
        .sticky .fields-dropdown-mobile ul.dropdown-content li a.active,
        .sticky .fields-dropdown-mobile ul.dropdown-content li a:hover,
        #pages_container ul.dropdown-content li a.active,   
        #pages_container ul.dropdown-content li a:hover, 
        #pages_container .roles-dropdown ul.dropdown-content li a.active,   
        #pages_container .roles-dropdown ul.dropdown-content li a:hover, 
        #pages_container .field-types-dropdown ul li a.active,
        #pages_container .field-types-dropdown ul li a:hover,  
        #fields_list_container .roles-dropdown ul.dropdown-content li a.active,
        #fields_list_container .roles-dropdown ul.dropdown-content li a:hover,
        #fields_list_container .field-types-dropdown ul li a.active,
        #fields_list_container .field-types-dropdown ul li a:hover  {
          background-color: rgb(1 173 239 / 10%) !important; 
          color: #01ADEF !important; 
          border-radius: 7px
        }
        #fields_list_container .base-button, #docuseal_modal_container .base-button {
          border-radius: 10px;
          font-size: 14px;
          text-transform: capitalize;
          background-color: #01ADEF;
          width: 100%;
          height: 40px;
          min-height: 40px;
          border: none;
          color:#ffffff
        }
        #fields_list_container .cancel-draw-button {
          width: auto;
        }
        #fields_list_container .base-button:hover, #docuseal_modal_container .base-button:hover {
          background-color: #1797c8; 
        }
        #docuseal_modal_container .modal-box {
          background: #ffffff;
        }
        .base-input, .base-textarea, .select-bordered, .input-bordered {
          border-radius: 10px;
        }
        .input-bordered {
          font-size: 15px;
        }
        .base-input:hover, .base-textarea:hover, 
        .select-bordered:hover, .input-bordered:hover {
          border-color: rgb(0 0 0 / 87%);
        }
        .base-input:focus, .base-input:focus-within, 
        .base-textarea:focus, .base-textarea:focus-within,
        .select-bordered:focus, .select-bordered:focus-within,
        .input-bordered:focus, .input-bordered:focus-within {
          border-color:#01ADEF;
          outline-style: none;
        }
        #pages_container ul.dropdown-content li label:hover,  
        .field-settings-dropdown ul li:hover,
        .field-settings-dropdown ul li a:hover, 
        .field-settings-dropdown ul li label:hover {
          background-color: rgb(1 173 239 / 10%) !important; 
          color: #01ADEF !important; 
          border-radius: 7px
        }
        #pages_container ul.dropdown-content li label:hover .label-text, 
        .field-settings-dropdown ul li label:hover .label-text {
          color: #01ADEF !important; 
        }
        #fields_list_container:has(.sticky) > div:nth-child(2) {
          display: none;
        }
        .sticky .fields-dropdown-mobile label {
          background: #01ADEF !important;
          border-color: #01ADEF !important;
          width: 48px;
          height: 48px;
          min-height: 48px;
        }
        .sticky .fields-dropdown-mobile ul.dropdown-content {
          background: #ffffff !important;
        }
      `}
    />
  );
};

export default DocusealBuilderLayout;

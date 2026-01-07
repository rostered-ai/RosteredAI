import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DocumentPanelKey, DocumentState } from './types';

const initialDocumentState: DocumentState = {
  existing: false,
  scratch: false,
  documentPanel: false,
  formPanel: false,
  sendContractPanel: false,
  previewContractPanel: false,
  auditLog: false,
  editArea: false,
  version: false,
};

export const useMenuState = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [document, setDocument] = useState<DocumentState>(initialDocumentState);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const openMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    setIsOpen(true);
  };

  const closeMenu = () => {
    setIsOpen(false);
    setAnchorEl(null);
  };

  const setDocumentType = (type: DocumentPanelKey | DocumentPanelKey[]) => {
    const typeArray = Array.isArray(type) ? type : [type];

    // reset all to false first
    const newDocumentState = {
      existing: false,
      scratch: false,
      documentPanel: false,
      formPanel: false,
      sendContractPanel: false,
      previewContractPanel: false,
      auditLog: false,
      editArea: false,
      version: false,
    };

    // set all keys from the array to true
    for (const key of typeArray) {
      newDocumentState[key] = true;
    }

    setDocument(newDocumentState);
  };

  const closeDocumentPanel = (key: keyof typeof document) => {
    setDocument((prev) => ({
      ...prev,
      [key]: false,
    }));
  };

  const resetDocument = () => {
    setDocument(initialDocumentState);
  };

  return {
    navigate,
    isOpen,
    anchorEl,
    document,
    isLoading,
    setIsLoading,
    openMenu,
    closeMenu,
    setDocument,
    setDocumentType,
    resetDocument,
    closeDocumentPanel,
  };
};

import CardDetails from './CardDetails';
import HrCreateOptions from './HrCreateOptions';
import CreateTemplateOption from './CreateTemplateOption';
import { useMenuState } from './useMenuState';
import ContractDocumentFromScratch from './documentTemplate/contractDocumentFromScratch/ContractDocumentFromScratch';
import DocumentPanel from './documentTemplate/DocumentPanel';
import FormPanel from './documentTemplate/FormPanel';

export const HrDashboard = () => {
  const menuState = useMenuState();

  return (
    <>
      <CardDetails />
      <HrCreateOptions menuState={menuState} />

      {menuState.isOpen && <CreateTemplateOption menuState={menuState} />}
      {(menuState.document.scratch || menuState.document.existing) && (
        <ContractDocumentFromScratch
          menuState={menuState}
          isRedirect={true}
          isPdf={menuState.document.existing}
        />
      )}
      {menuState.document.documentPanel && (
        <DocumentPanel menuState={menuState} />
      )}
      {menuState.document.formPanel && <FormPanel menuState={menuState} />}
    </>
  );
};

import React, { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import MultiFileUploaderCard from '@/components/ui/logo-uploader/variants/MultiFileUploaderCard';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { FormPanelProps } from '../types';
import { ContractReviewPanelRef } from './types/SendContractPanelTypes';
import { Slideover } from './Slideover';
import ReviewDocument from './ReviewDocument';

const FormPanel = ({ menuState }: FormPanelProps) => {
  const reviewFormRef = useRef<ContractReviewPanelRef>(null);
  const [uploadedFiles] = useState<File[]>([]);
  const [currentStep, setCurrentStep] = useState<
    'form' | 'sentContract' | 'review'
  >('form');

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm();

  const renderActions = () => {
    if (currentStep === 'review') {
      return [
        {
          label: 'Back',
          variant: 'dark' as const,
          onClick: handleBackToSend,
          type: 'button' as const,
          disabled: menuState.isLoading,
        },
        {
          label: 'Finish & Send',
          onClick: () => setCurrentStep('review'),
          variant: 'primary' as const,
          type: 'button' as const,
          disabled: menuState.isLoading,
        },
      ];
    }
    if (currentStep === 'sentContract') {
      return [
        {
          label: 'Back',
          variant: 'dark' as const,
          onClick: handleBackToSend,
          type: 'button' as const,
          disabled: menuState.isLoading,
        },
        {
          label: 'Review Documents',
          onClick: () => setCurrentStep('review'),
          variant: 'primary' as const,
          type: 'button' as const,
          disabled: menuState.isLoading,
        },
      ];
    }
    return [
      {
        label: 'Cancel',
        variant: 'dark' as const,
        onClick: () => {
          handleCloseDrawer();
        },
        type: 'button' as const,
        disabled: menuState.isLoading,
      },
      {
        label: menuState.isLoading ? 'Creating...' : 'Next',
        onClick: handleSubmit(onSubmit),
        variant: 'primary' as const,
        type: 'submit' as const,
        disabled: menuState.isLoading,
      },
    ];
  };

  const onSubmit = (data: any) => {
    setCurrentStep('sentContract');
  };

  const handleBackToSend = () => {
    if (currentStep === 'review') {
      setCurrentStep('sentContract');
    } else if (currentStep === 'sentContract') {
      setCurrentStep('form');
    }
  };

  const handleCloseDrawer = () => {
    menuState.resetDocument();
  };

  const getTitle = () => {
    if (currentStep === 'form') return 'Send Onboarding Contract';
    if (currentStep === 'sentContract')
      return 'Send Contracts & Document to Sandip Patel';
    return 'Send Contracts & Document to Sandip Patel';
  };

  const getWidth = () => {
    if (currentStep === 'form') return 'xl';
    return '1100px';
  };

  // ✅ Extracted content instead of using nested ternary in JSX
  let content;
  if (currentStep === 'form') {
    content = (
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-container">
          <div className="inner-form-section">
            <h5 className="inner-form-title">Send Contract</h5>
            <div className="form-group">
              <label
                htmlFor="#address-1"
                className="form-label"
                style={{ color: '#222222' }}
              >
                Select contracts
              </label>
              <Controller
                name="state"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    name="state"
                    options={[]}
                    value={field.value || ''}
                    onChange={(value) => field.onChange(value)}
                    error={!!errors.state}
                    placeholder="Default Pay Condition Change Agreement"
                    searchConfig={{
                      placeholder: 'Search',
                    }}
                  />
                )}
              />
            </div>
          </div>
          <div className="inner-form-section">
            <h5 className="inner-form-title">
              Send document bundles and documents
            </h5>
            <div className="form-group">
              <label
                htmlFor="#address-1"
                className="form-label"
                style={{ color: '#222222' }}
              >
                Send default documents
              </label>
              <Controller
                name="state"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    name="state"
                    options={[]}
                    value={field.value || ''}
                    onChange={(value) => field.onChange(value)}
                    error={!!errors.state}
                    placeholder="Select"
                    searchConfig={{
                      placeholder: 'Search',
                    }}
                  />
                )}
              />
            </div>
            <div className="form-group">
              <MultiFileUploaderCard
                savedFiles={uploadedFiles}
                maxFiles={5}
                onChange={() => { }}
                onRemove={() => { }}
                placeholder="Add files (optional)"
              />
            </div>
          </div>
        </div>
      </form>
    );
  } else if (currentStep === 'sentContract') {
    content = <Slideover ref={reviewFormRef} />;
  } else {
    content = <ReviewDocument />;
  }

  return (
    <PrimaryOffCanvas
      title={getTitle()}
      width={getWidth()}
      side="right"
      open={menuState.document.formPanel}
      onClose={handleCloseDrawer}
      actions={renderActions()}
      contractsReviewed={currentStep !== 'form'}
    >
      {content}
    </PrimaryOffCanvas>
  );
};

export default FormPanel;

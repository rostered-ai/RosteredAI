import TaxFileNumberForm from './components/TaxFileNumberForm';
import DetailSection from './components/DetailSections';
import { getUserOrStaffAI } from '@/lib/auth';
import { useStaff } from '../reuseablestores';
import { getTaxFile } from './api/taxFile_api';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Spinner } from '@/components/ui/spinner';

interface TaxDeclarationProps {
  handleBack?: () => void;
  isStaff?: boolean;
}

const buildTaxFileRows = (data: any, isStaff: boolean) => {
  const baseRows = [
    { label: 'Tax File Number:', value: data?.tfnNumber },
    { label: 'Pay basis:', value: data?.payBasis },
    { label: 'Residency status:', value: data?.residencyStatus },
    { label: 'Income type:', value: data?.incomeType },
    {
      label: 'Employment type:',
      value: data?.employementType,
    },
  ];

  if (isStaff) {
    return [
      ...baseRows,
      {
        label: 'I want to claim the tax-free threshold:',
        value: data?.employmentType,
      },
      {
        label:
          'I want to claim a zone, overseas forces or invalid and invalid carer tax offset:',
        value: data?.claimZoneOrCarerOffset ? 'Yes' : 'No',
      },
      {
        label: 'HELP/SSL/TSL Debt:',
        value: data?.hasHelpOrStudyLoan ? 'Yes' : 'No',
      },
      {
        label: 'I have a Financial Supplement debt:',
        value: data?.hasFinancialSupplementDebt ? 'Yes' : 'No',
      },
    ];
  }

  return [
    ...baseRows,
    {
      label: 'Claims a zone, overseas forces or invalid carer tax offset:',
      value: data?.tenentClaimZoneOrCarerOffset
        ? 'Yes, claim it'
        : 'Not, claim it',
    },
    {
      label: 'Claims the tax-free threshold from this employer:',
      value: data?.tenentClaimTaxFreeThreshold
        ? 'Yes, claim it'
        : 'Not, claim it',
    },
    {
      label:
        'Higher Education Loan Program (HELP), Student Startup Loan (SSL), Trade Support Loan (TSL):',
      value: data?.tenentHasHelpOrStudyLoan
        ? 'Yes, they have this debt'
        : 'No, they have this debt',
    },
  ];
};

const TaxDeclaration = ({
  handleBack,
  isStaff = false,
}: TaxDeclarationProps) => {
  const user = getUserOrStaffAI();
  const { staffDetails }: any = useStaff();

  const [data, setData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const staffId = user?.staffId || staffDetails?.tblStaffId;

  const fetchTaxFileData = async () => {
    setLoading(true);
    try {
      const response = await getTaxFile({
        tblTenantId: user?.tenantId,
        tblStaffId: staffId,
      });
      setData(response);
    } catch (error: any) {
      if (error?.status !== 404) {
        toast.error('Error fetching tax file data');
      }
      console.error('error', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.tenantId && staffDetails?.tblStaffId) {
      fetchTaxFileData();
    }

    return () => setData(null);
  }, [staffId]);

  const renderContent = () => {
    if (loading) return <Spinner />;

    if (isEditing || !data) {
      return (
        <TaxFileNumberForm
          handleBack={() => {
            setIsEditing(false);
            handleBack?.();
          }}
          isStaff={isStaff}
          taxFileData={data}
        />
      );
    }

    return (
      <DetailSection
        title="Tax File Number Declaration"
        onEdit={() => setIsEditing(true)}
        leftStripeColor="#00AEEF"
        backgroundColor="#F0FBFF"
        borderColor="#D8F1FF"
        titleColor="#222"
        labelColor="#333"
        valueColor="#000"
        className="custom-tfn-section"
        rows={buildTaxFileRows(data, isStaff)}
      />
    );
  };

  return <div>{renderContent()}</div>;
};

export default TaxDeclaration;

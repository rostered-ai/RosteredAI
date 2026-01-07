import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { useEffect, useState, useCallback } from 'react';
import BankForm from './bankForm';
import SuperFundForm from './superFundForm';
import {
  fetchStaffDetails,
  getBankAndSuper,
  getBankDetails,
  getSuperFundDetails,
} from './api/bank_api';
import { useStaff } from '../reuseablestores';
import { getUserAI } from '@/lib/auth';
import {
  DetailRow,
  DetailSectionProps,
  InfoBoxProps,
  StaffData,
  StaffDetails,
} from './type';

type LoadingState = {
  bank: boolean;
  superFund: boolean;
};

export const handleBsbInput = (e: React.ChangeEvent<HTMLInputElement>) => {
  // Remove non-digits
  const raw = e.target.value.replaceAll(/\D/g, '').slice(0, 6);

  // Format as 123-456
  const formatted = raw.length > 3 ? `${raw.slice(0, 3)}-${raw.slice(3)}` : raw;

  e.target.value = formatted;
};

export const formatBSB = (bsb?: any) => {
  if (!bsb) return '';
  const digits = bsb.replaceAll(/\D/g, '').slice(0, 6);
  return digits.length > 3
    ? `${digits.slice(0, 3)}-${digits.slice(3)}`
    : digits;
};

const InfoBox: React.FC<InfoBoxProps> = ({
  title,
  subtitle,
  buttonLabel,
  className,
  onClick,
  isLoading = false,
}) => {
  return (
    <Box mb={4} className={className ?? ''}>
      {title && (
        <Typography
          variant="subtitle1"
          fontWeight={600}
          sx={{ fontSize: '20px' }}
          mb={3}
        >
          {title}
        </Typography>
      )}

      {subtitle && (
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: '161px',
            padding: '40px 20px',
            borderRadius: '20px',
            border: '1px solid #F3F3F3',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '20px',
            backgroundColor: '#FAFAFA',
            opacity: isLoading ? 0.5 : 1,
            pointerEvents: isLoading ? 'none' : 'auto',
            transition: 'opacity 0.2s ease',
          }}
        >
          {/* CONTENT */}
          <Typography variant="subtitle1" fontWeight={600}>
            {subtitle}
          </Typography>

          <button
            type="button"
            className="light-sky-btn"
            style={{ width: 'max-content' }}
            onClick={onClick}
          >
            {buttonLabel}
          </button>

          {/* LOADING OVERLAY */}
          {isLoading && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '20px',
              }}
            >
              <CircularProgress size={32} />
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

const DetailSection: React.FC<DetailSectionProps> = ({
  title,
  rows,
  onEdit,
  isLoading = false,
}) => {
  return (
    <Box mb="30px">
      {/* HEADER */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb="20px"
        sx={{
          opacity: isLoading ? 0.5 : 1,
          pointerEvents: isLoading ? 'none' : 'auto',
          transition: 'opacity 0.2s ease',
        }}
      >
        <Typography
          variant="h6"
          fontWeight={600}
          sx={{ fontFamily: 'DM Sans !important' }}
        >
          {title}
        </Typography>

        <Button
          variant="outlined"
          onClick={onEdit}
          sx={{
            padding: '6px 16px',
            borderRadius: '10px',
            background: 'rgba(222,242,255,1)',
            border: 'none',
            color: 'rgba(1,173,239,1)',
            fontWeight: 500,
            fontSize: '14px',
            textTransform: 'none',
            '&:hover': {
              background: 'rgba(200,236,255,1)',
            },
            fontFamily: 'DM Sans !important',
          }}
          disabled={isLoading}
        >
          Edit
        </Button>
      </Box>

      {/* CONTENT BOX */}
      <Box
        sx={{
          position: 'relative', // REQUIRED
          border: '1px solid #F3F3F3',
          borderRadius: '20px',
          padding: { xs: '20px', sm: '32px' },
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          opacity: isLoading ? 0.5 : 1,
          pointerEvents: isLoading ? 'none' : 'auto',
          transition: 'opacity 0.2s ease',
        }}
      >
        {rows.map((row) => (
          <Box key={row.label} sx={{ display: 'flex', gap: '24px' }}>
            <Typography
              fontWeight={500}
              sx={{
                width: '200px',
                flexShrink: 0,
                fontFamily: 'DM Sans !important',
              }}
            >
              {row.label}
            </Typography>
            <Typography
              sx={{
                flex: 1,
                fontFamily: 'DM Sans !important',
                fontSize: '15px',
              }}
            >
              {row.value || '-'}
            </Typography>
          </Box>
        ))}

        {/* LOADING OVERLAY */}
        {isLoading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '20px',
            }}
          >
            <CircularProgress size={32} />
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default function BankAndSuperFund() {
  const [openDrawer, setOpenDrawer] = useState({
    bank: false,
    superFund: false,
  });
  const [data, setData] = useState<{ bank: any; superFund: any }>({
    bank: null,
    superFund: null,
  });
  const [staffData, setStaffData] = useState<StaffData | null>(null);

  const [loading, setLoading] = useState<LoadingState>({
    bank: false,
    superFund: false,
  });
  const { staffDetails }: any = useStaff();
  const user = getUserAI();
  const staffId = staffDetails?.tblStaffId || user?.staffId;

  const fetchBankDetails = useCallback(async () => {
    setLoading((p) => ({ ...p, bank: true }));

    try {
      const res = await getBankDetails({ staffId });
      setData((prev) => ({ ...prev, bank: res }));
    } finally {
      setLoading((p) => ({ ...p, bank: false }));
    }
  }, [staffId]);

  const fetchSuperFundDetails = useCallback(async () => {
    try {
      setLoading((p) => ({ ...p, superFund: true }));
      const res = await getSuperFundDetails({ staffId });
      setData((prev) => ({
        ...prev,
        superFund: {
          ...res,
          isExistingSuper: res.isExistingSuper ? 'yes' : 'no',
          fundType: res.isAPRAFund ? 'apra' : 'smsf',
        },
      }));
      if (res) {
        fetchStaffData();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading((p) => ({ ...p, superFund: false }));
    }
  }, [staffId]);

  const fetchStaffData = async (): Promise<void> => {
    try {
      setLoading((p) => ({ ...p, superFund: true }));
      const data: StaffDetails = await fetchStaffDetails(staffId ?? '');

      const formatAddress = (addressData: StaffDetails): string => {
        const { addressLine1, addressLine2, city, state, postCode, country } =
          addressData;
        return `${addressLine1 || ''} ${addressLine2 || ''} ${city || ''} ${state || ''} ${postCode || ''} ${country || ''}`
          .replaceAll(/\s+/g, ' ')
          .trim();
      };

      const formatFullName = (
        firstName?: string,
        middleName?: string,
        lastName?: string,
      ): string => {
        return `${firstName || ''} ${middleName || ''} ${lastName || ''}`.trim();
      };

      setStaffData({
        fullLegalName: formatFullName(
          data.firstName,
          data.middleName,
          data.lastName,
        ),
        address: formatAddress(data),
        dob: data.dateOfBirth,
        email: data.emailAddress ?? '',
        phone: data.mobileNumber || data.phoneNumber || '',
        tfnNumber: data.tfnNumber,
        employmentStart: data.hiredOn,
        employmentType: data.employmentType,
      });
    } catch (error) {
      console.error('Error fetching staff details:', error);
    } finally {
      setLoading((p) => ({ ...p, superFund: false }));
    }
  };

 const fetchAll = useCallback(async () => {
   setData({ bank: null, superFund: null });

   if (!staffId) return;
   setLoading({ bank: true, superFund: true });

   try {
     const { superDetail, bankDetail }: any = await getBankAndSuper({
       staffId,
     });

     setData({
       bank: bankDetail ?? null,
       superFund: superDetail
         ? {
             ...superDetail,
             isExistingSuper: superDetail.isExistingSuper ? 'yes' : 'no',
             fundType: superDetail.isAPRAFund ? 'apra' : 'smsf',
           }
         : null,
     });

     const staff = await fetchStaffDetails(staffId);
     setStaffData({
       fullLegalName:
         `${staff.firstName || ''} ${staff.middleName || ''} ${staff.lastName || ''}`.trim(),
       address:
         `${staff.addressLine1 || ''} ${staff.addressLine2 || ''} ${staff.city || ''} ${staff.state || ''} ${staff.postCode || ''} ${staff.country || ''}`
           .replaceAll(/\s+/g, ' ')
           .trim(),
       dob: staff.dateOfBirth,
       email: staff.emailAddress ?? '',
       phone: staff.mobileNumber || staff.phoneNumber || '',
       tfnNumber: staff.tfnNumber,
       employmentStart: staff.hiredOn,
       employmentType: staff.employmentType,
     });
   } catch (err) {
     console.error(err);
   } finally {
     setLoading({ bank: false, superFund: false });
   }
 }, [staffId]);

 useEffect(() => {
   fetchAll();
 }, [fetchAll]);

 const bankRows: DetailRow[] = [
   { label: 'Account Name :', value: data.bank?.accountName },
   { label: 'BSB Number :', value: data.bank?.bsbNumber },
   { label: 'Account Number :', value: data.bank?.accountNumber },
   { label: 'Bank Name :', value: data.bank?.bankName },
 ];

 const superFundRows: DetailRow[] = [
   { label: 'Fully Legal Name :', value: staffData?.fullLegalName },
   { label: 'Date of Birth :', value: staffData?.dob },
   { label: 'Address :', value: staffData?.address },
   { label: 'Email :', value: staffData?.email },
   { label: 'Phone Number :', value: staffData?.phone },
   { label: 'Tax File Number :', value: staffData?.tfnNumber },
   {
     label: 'Employment start date :',
     value: staffData?.employmentStart,
   },
   { label: 'Employment Type :', value: staffData?.employmentType },
 ];

 const hasBank = Boolean(data.bank);
 const hasSuperFund = Boolean(data.superFund);
   
  return (
    <>
      {hasBank ? (
        <DetailSection
          title="Bank Details"
          rows={bankRows}
          onEdit={() => setOpenDrawer({ bank: true, superFund: false })}
          isLoading={loading.bank}
        />
      ) : (
        <InfoBox
          title="Bank Details"
          subtitle="Add Bank Account Details"
          buttonLabel="Add Bank"
          onClick={() => setOpenDrawer({ bank: true, superFund: false })}
          isLoading={loading.bank}
        />
      )}

      {hasSuperFund ? (
        <DetailSection
          title="Super Fund"
          rows={superFundRows}
          onEdit={() => setOpenDrawer({ bank: false, superFund: true })}
          isLoading={loading.superFund}
        />
      ) : (
        <InfoBox
          title="Super Fund"
          subtitle="Setup Super Fund Details"
          buttonLabel="Setup"
          onClick={() => setOpenDrawer({ bank: false, superFund: true })}
          isLoading={loading.superFund}
        />
      )}

      {openDrawer.bank && (
        <BankForm
          open={openDrawer.bank}
          bankData={data.bank}
          staffId={staffId}
          userId={user?.id}
          onClose={() => setOpenDrawer({ bank: false, superFund: false })}
          onSuccess={fetchBankDetails}
        />
      )}

      {openDrawer.superFund && (
        <SuperFundForm
          open={openDrawer.superFund}
          superFundData={data.superFund}
          staffId={staffId}
          userId={user?.id}
          onClose={() => setOpenDrawer({ bank: false, superFund: false })}
          onSuccess={fetchSuperFundDetails}
          staffData={staffData}
        />
      )}
    </>
  );
}

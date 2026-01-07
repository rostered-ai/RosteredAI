import React from 'react';

interface UserInfoHeaderProps {
  data: {
    firstName: string;
    lastName: string;
    status: 'pending' | 'approved' | 'declined';
  };
  image: string;
  centerName: string;
  icons: {
    pending: string;
    approved: string;
    declined: string;
  };
}

const statusConfig = {
  pending: {
    bg: '#FFF2E7',
    text: '#FEA150',
    border: '#FFC18D',
    label: 'Pending Request',
  },
  approved: {
    bg: '#E1FFD7',
    text: '#16C47F',
    border: '#16C47F',
    label: 'Approved Request',
  },
  declined: {
    bg: '#FFF5F7',
    text: '#FF204E',
    border: '#FF204E',
    label: 'Declined Request',
  },
};

const UserInfoHeader: React.FC<UserInfoHeaderProps> = ({
  data,
  image,
  centerName,
  icons,
}) => {
  const status = data?.status?.toLowerCase() as keyof typeof statusConfig;
  const badge = statusConfig[status];

  return (
    <div className="form-container sticky top-0 z-50 flex flex-col h-full bg-[#F4FCFF]">
      <div className="bg-white font-dm rounded-lg p-4 mb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img className="size-12 rounded-lg" src={image} alt="User" />

            <div className="flex flex-col">
              <div className="flex items-center space-x-2">
                <h3 className="font-dm font-semibold text-base">
                  {data.firstName} {data.lastName}
                </h3>

                {status && (
                  <span
                    className="flex items-center gap-1 border text-sm px-1 rounded-full"
                    style={{
                      backgroundColor: badge.bg,
                      color: badge.text,
                      borderColor: badge.border,
                    }}
                  >
                    <img src={icons[status]} alt="" className="size-4" />
                    {badge.label}
                  </span>
                )}
              </div>

              <p className="text-sm mt-1 border-l-[6px] border-[#9747FF] pl-1">
                {centerName}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserInfoHeader;

import { useNavigate } from 'react-router-dom';
import { Grid2 as Grid } from '@mui/material';
import CrossRightArrow from '@/assets/contract/Main-icons.svg';
import WhiteRightArrow from '@/assets/contract/right-white-icon.svg';

const CardDetails = () => {
  const navigate = useNavigate();
  const metricsData = [
    {
      title: 'Total Staff',
      count: '56',
      subtitle: 'Last Month',
      change: '20+ Added',
      changeColor: '#16C47F',
      bgColor: '#E3F2FD',
      onClick: () => { },
    },
    {
      title: 'New Staff',
      count: '20',
      subtitle: 'Last Week',
      change: '5+ Added',
      changeColor: '#16C47F',
      bgColor: '#E8F5E8',
      onClick: () => navigate('/app/onboarding_process'),
    },
    {
      title: 'Onboarding Form Completed',
      count: '20',
      subtitle: 'Last Week',
      change: '10+ Staff Signed',
      changeColor: '#16C47F',
      bgColor: '#FFF3E0',
      onClick: () => { },
    },
    {
      title: 'Onboarding Form Pending',
      count: '10',
      subtitle: 'Last Week',
      change: '5+ Staff Get Form',
      changeColor: '#16C47F',
      bgColor: '#F3E5F5',
      onClick: () => { },
    },
  ];

  return (
    <div>
      <div className="inner-page-title !border !border-y-[#F3F3F3] bg-light2 flex">
        <div className="page-title-text">
          <h3 className="text-3xl font-semibold font-dm">Human Resource</h3>
          <div className="text-xs font-dm">
            Rostered.ai allows you to store qualification dates on each
            employee's profile. You can also specify that certain roles must be
            worked by an employee with a valid in-date qualifications.
          </div>
          <div className="hr-box mt-4">
            {/* Desktop Grid Layout */}
            <div className="hidden sm:block">
              <Grid container spacing={2}>
                {metricsData.map((metric, index) => (
                  <Grid
                    key={index}
                    size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 3 }}
                  >
                    <div className="hr-card bg-white flex justify-between h-[136px] rounded-2xl pb-4 pt-2 pr-2 pl-4">
                      <div className="flex py-2 justify-between flex-col">
                        <p className="text-sm font-medium font-dm">
                          {metric.title}
                        </p>
                        <div className="text-2xl font-dm font-semibold">
                          {metric.count}
                        </div>
                        <p className="text-sm -mb-2">
                          {metric.subtitle}{' '}
                          <span className="text-green">{metric.change}</span>
                        </p>
                      </div>
                      <div>
                        <button
                          className="group bg-lightBlue hover:bg-primaryBlue p-3 w-fit rounded-full"
                          onClick={metric.onClick}
                        >
                          <img
                            className="group-hover:hidden"
                            src={CrossRightArrow}
                            alt=""
                          />
                          <img
                            className="hidden group-hover:block"
                            src={WhiteRightArrow}
                            alt=""
                          />
                        </button>
                      </div>
                    </div>
                  </Grid>
                ))}
              </Grid>
            </div>

            {/* Mobile Horizontal Scroll Layout */}
            <div className="block sm:hidden">
              <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                {metricsData.map((metric, index) => (
                  <div
                    key={index}
                    className="hr-card bg-white flex justify-between h-[140px] rounded-2xl pb-4 pt-2 pr-2 pl-4 flex-shrink-0"
                    style={{ width: '176px' }}
                  >
                    <div className="flex py-2 justify-between flex-col">
                      <p className="text-sm font-medium font-dm">
                        {metric.title}
                      </p>
                      <div className="text-2xl font-dm font-semibold">
                        {metric.count}
                      </div>
                      <p className="text-sm -mb-2">
                        {metric.subtitle}{' '}
                        <span className="text-green">{metric.change}</span>
                      </p>
                    </div>
                    <div>
                      <button
                        className="group bg-lightBlue hover:bg-primaryBlue p-2 w-fit rounded-full"
                        onClick={metric.onClick}
                      >
                        <img
                          className="group-hover:hidden min-w-4"
                          src={CrossRightArrow}
                          alt=""
                        />
                        <img
                          className="hidden group-hover:block min-w-4"
                          src={WhiteRightArrow}
                          alt=""
                        />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardDetails;

import SoCloseIcon from '@/assets/soClose-icon.svg';
import Logo from '@/assets/logo (2).png';

export const FinalNotifiedPage = () => {
  return (
    <div className="page-container login-page bg-primary-light">
      <div className="login-container  ">
        <div className="login-logo">
          <img src={Logo} alt="Logo" />
        </div>
        <div className="login-form py-6   flex flex-col items-center !mt-16">
          <div className="group-space">
            <img src={SoCloseIcon} alt="Logo" />
            <h3>You're so close!</h3>
          </div>
          <hr className="w-full " />
          <p className="text-[#555555] mt-5 mb-2 text-base">
            We've notified your manager to get you added to Shop13.
          </p>
        </div>
      </div>
    </div>
  );
};

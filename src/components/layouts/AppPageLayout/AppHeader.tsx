import markJohn from '@/assets/markJohn.png';
import { AppHeaderProps } from './type';

const AppHeader = ({ user, email }: AppHeaderProps) => {
  return (
    <div className="staff-header">
      <div className="staff-user">
        <div className="staff-user-img">
          <img src={markJohn} alt="User" />
          <button
            type="button"
            title="Change Image"
            className="change-staff-user-img"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 15 15"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M14.5911 4.16309L13.2405 5.51367C13.1028 5.65137 12.8802 5.65137 12.7425 5.51367L9.49052 2.26172C9.35282 2.12402 9.35282 1.90137 9.49052 1.76367L10.8411 0.413086C11.389 -0.134766 12.2796 -0.134766 12.8304 0.413086L14.5911 2.17383C15.1419 2.72168 15.1419 3.61231 14.5911 4.16309ZM8.33036 2.92383L0.637001 10.6172L0.0159074 14.1768C-0.0690536 14.6572 0.349892 15.0732 0.830361 14.9912L4.38993 14.3672L12.0833 6.67383C12.221 6.53613 12.221 6.31348 12.0833 6.17578L8.83134 2.92383C8.69071 2.78613 8.46806 2.78613 8.33036 2.92383ZM3.63993 9.95801C3.4788 9.79688 3.4788 9.53906 3.63993 9.37793L8.15165 4.86621C8.31278 4.70508 8.57059 4.70508 8.73173 4.86621C8.89286 5.02734 8.89286 5.28516 8.73173 5.44629L4.22001 9.95801C4.05888 10.1191 3.80106 10.1191 3.63993 9.95801ZM2.58231 12.4219H3.98856V13.4854L2.09892 13.8164L1.18778 12.9053L1.51884 11.0156H2.58231V12.4219Z" />
            </svg>
          </button>
        </div>
        <h1 className="staff-user-name">{user || 'User Profile'}</h1>
      </div>
    </div>
  );
};

export default AppHeader;

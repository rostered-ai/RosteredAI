import React from 'react';

import AddIcon from '../../../assets/AddIconWhite.svg';
import EmptyDataImage from '../../../assets/EmptyData.svg';

interface TableAction {
  buttonText?: string;
  handleAdd?: () => void;
}
const EmptyData: React.FC<TableAction> = ({ buttonText, handleAdd }) => {
  return (
    <div>
      <div className="flex h-full flex-col items-center justify-center">
        <img
          className="h-72 w-96 mb-3"
          src={EmptyDataImage}
          alt="No Data Found"
        />
        {buttonText && (
          <button onClick={handleAdd} className="btn btn-primary btn-medium">
            <img src={AddIcon} alt="tools-icons" />

            {buttonText}
          </button>
        )}
      </div>
    </div>
  );
};

export default EmptyData;

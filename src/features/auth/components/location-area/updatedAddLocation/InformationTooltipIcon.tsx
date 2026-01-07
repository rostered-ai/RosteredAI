import { Tooltip } from '@mui/material';
import IconTooltip from '../../../../../assets/IconTooltip.svg';
import { InformationTooltipIconProps } from './type';

const InformationTooltipIcon = ({
  title,
  labelName,
  isRequired = true,
}: InformationTooltipIconProps) => {
  return labelName ? (
    <label
      htmlFor="#text-business-name"
      className="form-label"
      style={{
        color: '#222222',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
      }}
    >
      <span
        style={{
          maxWidth: '249px',
          overflow:
            title === 'Add Tags' ||
            title === 'Add Tags with Colors' ||
            title === 'Add Tags with Colours'
              ? 'unset'
              : 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          display: 'inline-block',
          verticalAlign: 'middle',
        }}
      >
        {labelName}
      </span>
      {isRequired && <span style={{ color: 'red' }}>*</span>}

      {title && (
        <Tooltip
          title={title}
          arrow
          enterTouchDelay={0}
          leaveTouchDelay={3000}
          disableHoverListener={false}
          disableFocusListener={false}
          disableTouchListener={false}
        >
          <button
            style={{
              margin: 0,
              display: 'inline-block',
              verticalAlign: 'middle',
              cursor: 'pointer',
              touchAction: 'manipulation',
              background: 'none',
              border: 'none',
              padding: 0,
            }}
            tabIndex={0}
            aria-label={`Information about ${labelName}: ${title}`}
          >
            <img
              src={IconTooltip}
              alt="info-button"
              style={{ width: '14px', height: '14px' }}
            />
          </button>
        </Tooltip>
      )}
    </label>
  ) : (
    <Tooltip
      title={title}
      arrow
      enterTouchDelay={0}
      leaveTouchDelay={3000}
      disableHoverListener={false}
      disableFocusListener={false}
      disableTouchListener={false}
    >
      <button
        style={{
          margin: '0 0px 0 5px',
          display: 'inline-block',
          verticalAlign: 'middle',
          cursor: 'pointer',
          touchAction: 'manipulation',
          background: 'none',
          border: 'none',
          padding: 0,
        }}
        tabIndex={0}
        aria-label={`Information: ${title}`}
      >
        <img
          src={IconTooltip}
          alt="info-button"
          style={{ width: '14px', height: '14px' }}
        />
      </button>
    </Tooltip>
  );
};

export default InformationTooltipIcon;

export const InformationTooltipWithoutAsterisk = ({
  title,
  labelName,
}: InformationTooltipIconProps) => {
  return (
    <label
      htmlFor="#text-business-name"
      className="form-label"
      style={{
        color: '#222222',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
      }}
    >
      <span className={labelName === 'Add Tag' ? '' : 'label-ellipses'}>
        {labelName}
      </span>

      <Tooltip
        title={title}
        arrow
        enterTouchDelay={0}
        leaveTouchDelay={3000}
        disableHoverListener={false}
        disableFocusListener={false}
        disableTouchListener={false}
      >
        <button
          style={{
            margin: 0,
            display: 'inline-block',
            verticalAlign: 'middle',
            cursor: 'pointer',
            touchAction: 'manipulation',
            background: 'none',
            border: 'none',
            padding: 0,
          }}
          tabIndex={0}
          aria-label={`Information about ${labelName}: ${title}`}
        >
          <img
            src={IconTooltip}
            alt="info-button"
            style={{ width: '14px', height: '14px' }}
          />
        </button>
      </Tooltip>
    </label>
  );
};

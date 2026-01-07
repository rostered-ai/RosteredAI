import { useState } from 'react';
import {
  CalendarComponent,
  ChangedEventArgs,
} from '@syncfusion/ej2-react-calendars';
import './scheduler.css';

const Default = () => {
  const [selectedValue, setSelectedValue] = useState<string>('');
  const onchange = (args: ChangedEventArgs): void => {
    /* Displays selected date in the label */
    if (args.value) {
      setSelectedValue(args.value.toLocaleDateString());
    }
  };

  return (
    <div className="control-pane">
      <div className="control-section">
        <div className="calendar-control-section" style={{ overflow: 'auto' }}>
          <CalendarComponent change={onchange}></CalendarComponent>
          <label id="date_label">Selected Value: {selectedValue} </label>
        </div>
      </div>
    </div>
  );
};
export default Default;

import {
  addClass,
  closest,
  extend,
  remove
} from '@syncfusion/ej2-base';
import { DragAndDropEventArgs } from '@syncfusion/ej2-navigations';
import { TreeViewComponent } from '@syncfusion/ej2-react-navigations';
import {
  ActionEventArgs,
  CellClickEventArgs,
  DragAndDrop,
  Inject,
  Month,
  Resize,
  ResourceDetails,
  ResourceDirective,
  ResourcesDirective,
  ScheduleComponent,
  TimelineMonth,
  TimelineViews,
  ToolbarItemDirective,
  ToolbarItemsDirective,
  TreeViewArgs,
  ViewDirective,
  ViewsDirective,
  Week
} from '@syncfusion/ej2-react-schedule';
import * as React from 'react';
import { useRef } from 'react';
import './scheduler.css';

import * as dataSource from '../../../app/data.json';

export const Scheduler = () => {
  const scheduleObj = useRef<ScheduleComponent>(null);
  const treeObj = useRef<TreeViewComponent>(null);
  const [consultantData, setConsultantData] = React.useState([
    {
      Text: 'Mark',
      Id: 1,
      GroupId: 1,
      Color: '#bbdc00',
      Designation: 'Worker',
    },
    {
      Text: 'Alex',
      Id: 2,
      GroupId: 2,
      Color: '#9e5fff',
      Designation: 'Teacher',
    },
  ]);
  let isTreeItemDropped: boolean = false;
  let draggedItemId: string = '';
  const allowDragAndDrops: boolean = true;
  const fields: Record<string, any> = {
    dataSource: (dataSource as Record<string, any>).waitingList,
    id: 'Id',
    text: 'Name',
  };
  const data: Record<string, any>[] = extend(
    [],
    (dataSource as Record<string, any>).hospitalData,
    undefined,
    true,
  ) as Record<string, any>[];
  const departmentData: Record<string, any>[] = [
    { Text: 'MELBOURNE', Id: 1, Color: '#bbdc00' },
    { Text: 'GOLD COAST', Id: 2, Color: '#9e5fff' },
  ];

  const getConsultantName = (value: ResourceDetails | TreeViewArgs): string => {
    const textField = (value as ResourceDetails).resource.textField;
    return textField
      ? ((value as ResourceDetails).resourceData[textField] as string)
      : '';
    // return (value as ResourceDetails).resourceData[(value as ResourceDetails).resource.textField] as string;
  };

  const getConsultantImage = (value: ResourceDetails): string => {
    return getConsultantName(value).toLowerCase();
  };

  const getConsultantDesignation = (value: ResourceDetails): string => {
    return (value as ResourceDetails).resourceData.Designation as string;
  };

  const resourceHeaderTemplate = (props: any) => {
    return (
      <div className="template-wrap">
        <div className="specialist-category">
          <div
            className={'specialist-image ' + getConsultantImage(props)}
          ></div>
          <div className="specialist-name"> {getConsultantName(props)}</div>
          <div className="specialist-designation">
            {getConsultantDesignation(props)}
          </div>
        </div>
      </div>
    );
  };

  const treeTemplate = (props: any) => {
    return (
      <div id="waiting">
        <div id="waitdetails">
          <div id="waitlist">{props.Name}</div>
          <div id="waitcategory">
            {props.DepartmentName} - {props.Description}
          </div>
        </div>
      </div>
    );
  };

  const onItemSelecting = (args: any): void => {
    args.cancel = true;
  };

  const onTreeDrag = (event: any): void => {
    if (scheduleObj!.current!.isAdaptive) {
      const classElement: HTMLElement =
        scheduleObj.current!.element.querySelector('.e-device-hover')!;
      if (classElement) {
        classElement.classList.remove('e-device-hover');
      }
      if (event.target.classList.contains('e-work-cells')) {
        addClass([event.target], 'e-device-hover');
      }
    }
  };

  const onActionBegin = (event: ActionEventArgs): void => {
    if (event.requestType === 'eventCreate' && isTreeItemDropped) {
      const treeViewData: Record<string, any>[] = treeObj.current!.fields
        .dataSource as Record<string, any>[];
      const filteredPeople: Record<string, any>[] = treeViewData.filter(
        (item: any) => item.Id !== parseInt(draggedItemId, 10),
      );
      treeObj.current!.fields.dataSource = filteredPeople;
      const elements: NodeListOf<HTMLElement> = document.querySelectorAll(
        '.e-drag-item.treeview-external-drag',
      );
      // for (let i: number = 0; i < elements.length; i++) {
      //   remove(elements[i]);
      // }
      for(let element of elements) {
        remove(element)
      }
    }
  };

  const onTreeDragStop = (event: DragAndDropEventArgs): void => {
    const treeElement: Element = closest(event.target, '.e-treeview');
    const classElement: HTMLElement =
      scheduleObj.current!.element.querySelector('.e-device-hover')!;
    if (classElement) {
      classElement.classList.remove('e-device-hover');
    }
    if (!treeElement) {
      event.cancel = true;
      const scheduleElement: Element = closest(event.target, '.e-content-wrap');
      if (scheduleElement) {
        const treeviewData: Record<string, any>[] = treeObj.current!.fields
          .dataSource as Record<string, any>[];
        if (event.target.classList.contains('e-work-cells')) {
          const filteredData: Record<string, any>[] = treeviewData.filter(
            (item: any) =>
              item.Id === parseInt(event.draggedNodeData.id as string, 10),
          );
          const cellData: CellClickEventArgs =
            scheduleObj.current!.getCellDetails(event.target);
          if (cellData.groupIndex !== undefined) {
            const resourceDetails: ResourceDetails =
              scheduleObj.current!.getResourcesByIndex(cellData.groupIndex);

            const eventData: Record<string, any> = {
              Name: filteredData[0].Name,
              StartTime: cellData.startTime,
              EndTime: cellData.endTime,
              IsAllDay: cellData.isAllDay,
              Description: filteredData[0].Description,
              DepartmentID: resourceDetails.resourceData.GroupId,
              ConsultantID: resourceDetails.resourceData.Id,
            };

            const addNewRow = [...consultantData];
            addNewRow.push({
              Text: eventData.Name,
              Id: consultantData.length + 1,
              GroupId: eventData.DepartmentID,
              Color: '#bbdc00',
              Designation: eventData.Description,
            });
            setConsultantData(addNewRow);

            isTreeItemDropped = true;
            draggedItemId = event.draggedNodeData.id as string;
          }
        }
      }
    }
    document.body.classList.remove('e-disble-not-allowed');
  };

  const onTreeDragStart = () => {
    document.body.classList.add('e-disble-not-allowed');
  };

  const cellHeaderTemplate = (props: any) => {
    const startDate = new Date(props.date);

    const startOfWeek = new Date(startDate);
    startOfWeek.setDate(
      startOfWeek.getDate() -
        (startOfWeek.getDay() === 0 ? 7 : startOfWeek.getDay() - 1),
    );

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const formattedDate = startDate.toDateString();
    const dayButtons = dayNames.map((day, index) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + index);
      return (
        <button
          className="date-range-header"
          key={day}
          onClick={() => handleDayClick(date)}
          style={{
            margin: '0 5px',

            border: 'none',
            padding: '5px 10px',
            cursor: 'pointer',
          }}
        >
          {day}
        </button>
      );
    });

    return (
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <span style={{ marginRight: '10px' }}>{formattedDate}</span>
        <span style={{ fontSize: '1rem' }}>|</span>
        <div style={{ display: 'flex' }}>{dayButtons}</div>
      </div>
    );
  };

  const handleDayClick = (date: any) => {
    scheduleObj.current!.selectedDate = date;

    const startOfWeek = new Date(date);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1);
    const endOfWeek = new Date(date);
    endOfWeek.setDate(endOfWeek.getDate() - endOfWeek.getDay() + 7);
    const existingSchedulerObj: any = { ...scheduleObj.current };
    existingSchedulerObj!.startDate = startOfWeek;
    existingSchedulerObj!.endDate = endOfWeek;
    existingSchedulerObj!.refresh();
  };

  const dateRangeTemplate = (props: any) => {
    const startOfWeek = new Date(props.startDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1);
    const endOfWeek = new Date(props.endDate);
    endOfWeek.setDate(endOfWeek.getDate() - endOfWeek.getDay() + 7);

    const formatDate = (date: any) => {
      return new Intl.DateTimeFormat('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(date);
    };

    return (
      <div>
        {props.currentView === 'TimelineDay'
          ? `${formatDate(startOfWeek)} to ${formatDate(endOfWeek)}`
          : `${formatDate(props.startDate)} to ${formatDate(props.endDate)}`}
      </div>
    );
  };
  return (
    <div className="schedule-control-section">
      <div className="col-lg-12 control-section">
        <div className="control-wrapper drag-sample-wrapper">
          <div className="schedule-container">
            <ScheduleComponent
              style={{ minHeight: '400px' }}
              dateRangeTemplate={dateRangeTemplate}
              ref={scheduleObj}
              cssClass="schedule-drag-drop"
              width="100%"
              height="auto"
              selectedDate={new Date(2021, 7, 2)}
              currentView="TimelineWeek"
              resourceHeaderTemplate={resourceHeaderTemplate}
              eventSettings={{
                dataSource: data,
                fields: {
                  subject: { title: 'Shift Name', name: 'Name' },
                  startTime: { title: 'From', name: 'StartTime' },
                  endTime: { title: 'To', name: 'EndTime' },
                  description: { title: 'Reason', name: 'Description' },
                },
              }}
              group={{
                enableCompactView: false,
                resources: ['Locations', 'Staffs'],
              }}
              actionBegin={onActionBegin}
            >
              
              <ResourcesDirective>
                <ResourceDirective
                  field="DepartmentID"
                  title="Location"
                  name="Locations"
                  allowMultiple={false}
                  dataSource={departmentData}
                  textField="Text"
                  idField="Id"
                  colorField="Color"
                />
                <ResourceDirective
                  field="ConsultantID"
                  title="Staff"
                  name="Staffs"
                  allowMultiple={false}
                  dataSource={consultantData}
                  textField="Text"
                  idField="Id"
                  groupIDField="GroupId"
                  colorField="Color"
                />
              </ResourcesDirective>
              <ToolbarItemsDirective>
                <ToolbarItemDirective
                  name="Previous"
                  align="Left"
                ></ToolbarItemDirective>
                <ToolbarItemDirective
                  name="Next"
                  align="Left"
                ></ToolbarItemDirective>
                <ToolbarItemDirective
                  name="Today"
                  align="Left"
                ></ToolbarItemDirective>
                <ToolbarItemDirective
                  name="DateRangeText"
                  align="Right"
                ></ToolbarItemDirective>
                <ToolbarItemDirective
                  name="Views"
                  align="Right"
                ></ToolbarItemDirective>

                <ToolbarItemDirective></ToolbarItemDirective>
              </ToolbarItemsDirective>
              <ViewsDirective>
                <ViewDirective
                  option="TimelineDay"
                  displayName="Timeline Week"
                  dateHeaderTemplate={cellHeaderTemplate}
                />
                <ViewDirective
                  option="TimelineWeek"
                  timeScale={{ enable: false }}
                  displayName="Week"
                />
                <ViewDirective option="TimelineMonth" displayName="Month" />
              </ViewsDirective>
              <Inject
                services={[
                  TimelineViews,
                  Week,
                  TimelineMonth,
                  Month,
                  Resize,
                  DragAndDrop,
                ]}
              />
            </ScheduleComponent>
          </div>
          <div className="treeview-container">
            <div className="title-container">
              <h1 className="title-text">Staff</h1>
            </div>
            <TreeViewComponent
              ref={treeObj}
              cssClass="treeview-external-drag"
              dragArea=".drag-sample-wrapper"
              nodeTemplate={treeTemplate}
              fields={fields}
              nodeDragStop={onTreeDragStop}
              nodeSelecting={onItemSelecting}
              nodeDragging={onTreeDrag}
              nodeDragStart={onTreeDragStart}
              allowDragAndDrop={allowDragAndDrops}
            />
            {/* <Button onClick={handleAddNewAreaClick}>New Allocation</Button> */}
          </div>
        </div>
      </div>
    </div>
  );
};

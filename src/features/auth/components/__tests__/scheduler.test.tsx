import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import React from 'react';
import { Scheduler } from '../../../scheduler/components/scheduler';

vi.mock('@syncfusion/ej2-react-schedule', () => {
  return {
    ScheduleComponent: ({ children }:any) => <div>{children}</div>,
    ResourcesDirective: ({ children }:any) => <div>ResourcesDirective</div>,
    ResourceDirective: () => <div>ResourceDirective</div>,
    ViewsDirective: ({ children }:any) => <div>{children}</div>,
    ViewDirective: () => <div>ViewDirective</div>,
    Inject: () => null,
    ToolbarItemsDirective: ({ children }:any) => <div>{children}</div>,
    ToolbarItemDirective: () => <div>ToolbarItemDirective</div>,
    TimelineViews: () => null,
    Week: () => null,
    TimelineMonth: () => null,
    Month: () => null,
    Resize: () => null,
    DragAndDrop: () => null,
  };
});

vi.mock('@syncfusion/ej2-react-navigations', () => {
  return {
    TreeViewComponent: ({ children }:any) => <div>{children}</div>,
  };
});

describe('Scheduler', () => {
  it('renders the Scheduler and TreeView components', () => {
    render(<Scheduler />);

  
    const schedulerContainer = screen.getByText(/ResourceDirective/);
    expect(schedulerContainer).toBeInTheDocument();

  
    const treeViewContainer = screen.getByText(/treeview-external-drag/);
    expect(treeViewContainer).toBeInTheDocument();
  });

  // it('displays initial consultant data correctly', () => {
  //   render(<Scheduler />);

  
  //   expect(screen.getByText('Mark')).toBeInTheDocument();
  //   expect(screen.getByText('Alex')).toBeInTheDocument();
  // });

  // it('handles drag and drop interaction', async () => {
  //   render(<Scheduler />);

  
  //   const treeViewItem = screen.getByText('Mark');
  //   const scheduleCell = screen.getByText('Mon');

  
  //   fireEvent.dragStart(treeViewItem);
  //   fireEvent.dragEnter(scheduleCell);
  //   fireEvent.drop(scheduleCell);

  
  //   await waitFor(() => {
    
  //     expect(screen.getByText('Mark')).toBeInTheDocument();
  //   });
  // });

  // it('handles toolbar button actions', async () => {
  //   render(<Scheduler />);

  
  //   const previousButton = screen.getByText('Previous');
  //   fireEvent.click(previousButton);

  
  
  //   await waitFor(() => {
    
  //     expect(screen.getByText('Previous')).toBeInTheDocument();
  //   });
  // });

  // it('checks if date range header is displayed correctly', async () => {
  //   render(<Scheduler />);

  
  //   const dateRangeHeader = screen.getByText(/Mon/);
  //   expect(dateRangeHeader).toBeInTheDocument();
  // });
});

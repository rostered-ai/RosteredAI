import { fireEvent, render, screen } from '@testing-library/react';
import { StaffRegisterForm } from '../staff-registration-form';

vi.mock('@/features/auth/components/staff-components/staffsidebar', () => ({
  StaffSubSidebarForm: () => <div>Staff Sub Sidebar Form</div>,
}));

vi.mock(
  '@/features/auth/components/staff-components/staffavailabilitylist',
  () => ({
    StaffAvailabilityListForm: () => <div>Staff Availability List Form</div>,
  }),
);

vi.mock('@/features/auth/components/staff-components/staffcontactlist', () => ({
  StaffContactList: () => <div>Staff Contact List</div>,
}));

describe('StaffRegisterForm', () => {
  it('renders the correct initial tab content (User)', () => {
    render(<StaffRegisterForm />);

    expect(screen.getByText('Staff Sub Sidebar Form')).toBeInTheDocument();
    expect(screen.queryByText('Staff Availability List Form')).toBeNull();
    expect(screen.queryByText('Staff Contact List')).toBeNull();

    const userTab = screen.getByText('User');
    expect(userTab).toHaveClass('border-[#077bff]');
  });

  it('renders the correct content when "Availability" tab is clicked', () => {
    render(<StaffRegisterForm />);

    fireEvent.click(screen.getByText('Availability'));

    expect(
      screen.getByText('Staff Availability List Form'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Staff Sub Sidebar Form')).toBeNull();
    expect(screen.queryByText('Staff Contact List')).toBeNull();

    const availabilityTab = screen.getByText('Availability');
    expect(availabilityTab).toHaveClass('border-[#077bff]');
  });

  it('renders the correct content when "Contact" tab is clicked', () => {
    render(<StaffRegisterForm />);

    fireEvent.click(screen.getByText('Contact'));

    expect(screen.getByText('Staff Contact List')).toBeInTheDocument();
    expect(screen.queryByText('Staff Sub Sidebar Form')).toBeNull();
    expect(screen.queryByText('Staff Availability List Form')).toBeNull();

    const contactTab = screen.getByText('Contact');
    expect(contactTab).toHaveClass('border-[#077bff]');
  });

  it('should highlight the active tab correctly when navigating between tabs', () => {
    render(<StaffRegisterForm />);

    const userTab = screen.getByText('User');
    const availabilityTab = screen.getByText('Availability');
    const contactTab = screen.getByText('Contact');

    expect(userTab).toHaveClass('border-[#077bff]');
    expect(availabilityTab).toHaveClass('border-transparent');
    expect(contactTab).toHaveClass('border-transparent');

    fireEvent.click(availabilityTab);
    expect(availabilityTab).toHaveClass('border-[#077bff]');
    expect(userTab).toHaveClass('border-transparent');
    expect(contactTab).toHaveClass('border-transparent');

    fireEvent.click(contactTab);
    expect(contactTab).toHaveClass('border-[#077bff]');
    expect(userTab).toHaveClass('border-transparent');
    expect(availabilityTab).toHaveClass('border-transparent');
  });

  it('renders StaffSubSidebarForm correctly', () => {
    render(<StaffRegisterForm />);

    expect(screen.getByText('Staff Sub Sidebar Form')).toBeInTheDocument();
  });

  it('renders StaffAvailabilityListForm correctly', () => {
    render(<StaffRegisterForm />);

    fireEvent.click(screen.getByText('Availability'));

    expect(
      screen.getByText('Staff Availability List Form'),
    ).toBeInTheDocument();
  });

  it('renders StaffContactList correctly', () => {
    render(<StaffRegisterForm />);

    fireEvent.click(screen.getByText('Contact'));

    expect(screen.getByText('Staff Contact List')).toBeInTheDocument();
  });
});

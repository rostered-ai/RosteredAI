import { fireEvent, render, screen } from '@testing-library/react';
import { TenantRegisterForm } from '../tenant-registration-form';

vi.mock('@/features/auth/components/tenant-components/tenantsubsidebar', () => ({
  TenantSubSidebarForm: vi.fn(() => <div>Tenant Sub Sidebar Form</div>),
}));

vi.mock('@/features/auth/components/tenant-components/addresslist', () => ({
  TenantAddressListForm: vi.fn(() => <div>Tenant Address List Form</div>),
}));

vi.mock('@/features/auth/components/tenant-components/locationlist', () => ({
  TenantLocationListForm: vi.fn(() => <div>Tenant Location List Form</div>),
}));

vi.mock('@/features/auth/components/tenant-components/arealist', () => ({
  TenantAreaListForm: vi.fn(() => <div>Tenant Area List Form</div>),
}));

describe('TenantRegisterForm', () => {
  it('renders the correct initial tab content (Tenant)', () => {
    render(<TenantRegisterForm />);

  
    expect(screen.getByText('Tenant Sub Sidebar Form')).toBeInTheDocument();

  
    expect(screen.queryByText('Tenant Address List Form')).toBeNull();
    expect(screen.queryByText('Tenant Location List Form')).toBeNull();
    expect(screen.queryByText('Tenant Area List Form')).toBeNull();
  });

  it('renders the correct content when "Address" tab is clicked', () => {
    render(<TenantRegisterForm />);

  
    const addressTab = screen.getByText('Address');
    fireEvent.click(addressTab);

  
    expect(screen.getByText('Tenant Address List Form')).toBeInTheDocument();

  
    expect(screen.queryByText('Tenant Sub Sidebar Form')).toBeNull();
    expect(screen.queryByText('Tenant Location List Form')).toBeNull();
    expect(screen.queryByText('Tenant Area List Form')).toBeNull();
  });

  it('renders the correct content when "Location" tab is clicked', () => {
    render(<TenantRegisterForm />);

  
    const locationTab = screen.getByText('Location');
    fireEvent.click(locationTab);

  
    expect(screen.getByText('Tenant Location List Form')).toBeInTheDocument();

  
    expect(screen.queryByText('Tenant Sub Sidebar Form')).toBeNull();
    expect(screen.queryByText('Tenant Address List Form')).toBeNull();
    expect(screen.queryByText('Tenant Area List Form')).toBeNull();
  });

  it('renders the correct content when "Area" tab is clicked', () => {
    render(<TenantRegisterForm />);

  
    const areaTab = screen.getByText('Area');
    fireEvent.click(areaTab);

  
    expect(screen.getByText('Tenant Area List Form')).toBeInTheDocument();

  
    expect(screen.queryByText('Tenant Sub Sidebar Form')).toBeNull();
    expect(screen.queryByText('Tenant Address List Form')).toBeNull();
    expect(screen.queryByText('Tenant Location List Form')).toBeNull();
  });

  it('should highlight the active tab', () => {
    render(<TenantRegisterForm />);

    const tenantTab = screen.getByText('Tenant');
    const addressTab = screen.getByText('Address');
    const locationTab = screen.getByText('Location');
    const areaTab = screen.getByText('Area');

  
    expect(tenantTab).toHaveClass('border-[#077bff]');
    expect(addressTab).toHaveClass('border-transparent');
    expect(locationTab).toHaveClass('border-transparent');
    expect(areaTab).toHaveClass('border-transparent');

  
    fireEvent.click(addressTab);
    expect(addressTab).toHaveClass('border-[#077bff]');
    expect(tenantTab).toHaveClass('border-transparent');
    expect(locationTab).toHaveClass('border-transparent');
    expect(areaTab).toHaveClass('border-transparent');

  
    fireEvent.click(locationTab);
    expect(locationTab).toHaveClass('border-[#077bff]');
    expect(tenantTab).toHaveClass('border-transparent');
    expect(addressTab).toHaveClass('border-transparent');
    expect(areaTab).toHaveClass('border-transparent');

  
    fireEvent.click(areaTab);
    expect(areaTab).toHaveClass('border-[#077bff]');
    expect(tenantTab).toHaveClass('border-transparent');
    expect(addressTab).toHaveClass('border-transparent');
    expect(locationTab).toHaveClass('border-transparent');
  });
});

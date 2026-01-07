import { Spinner } from '@/components/ui/spinner';
import { Table } from '@/components/ui/table';
import { useUsers } from '@/features/users/api/get-users';




export const RegisteredUsers = () => {
  const usersQuery = useUsers();

  if (usersQuery.isLoading) {
    return (
      <div className="flex h-48 w-full items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const users = usersQuery.data?.data;

  if (!users) return null;

  return (
    <Table
      data={users}
      columns={[
        {
          title: 'First Name',
          field: 'firstName',
        },
        {
          title: 'Last Name',
          field: 'lastName',
        },
        {
          title: 'Email',
          field: 'email',
        },
        {
          title: 'Tenant',
          field: 'tenant',
        },
        {
          title: 'Actions',
          field: 'tenant',
        }
      ]}
    />
  );
};

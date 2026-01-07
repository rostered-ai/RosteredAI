import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

// API function to fetch employee audit history
export const getEmployeeAuditHistory = ({ data }: any) => {
    return postData('staff', `/api/staff/get-emp-audit-history`, data);
};

type EmployeeAuditHistoryOptions = {
    mutationConfig?: MutationConfig<any>;
};

// Hook to use the employee audit history API
export const useEmployeeAuditHistory = ({
    mutationConfig,
}: EmployeeAuditHistoryOptions = {}) => {
    const { onSuccess, ...restConfig } = mutationConfig || {};

    return useMutation({
        onSuccess: (...args) => {
            onSuccess?.(...args);
        },
        ...restConfig,
        mutationFn: getEmployeeAuditHistory,
    });
};

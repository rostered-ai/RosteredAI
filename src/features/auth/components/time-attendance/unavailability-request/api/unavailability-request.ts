import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const getUnavailabilityRequest = ({ data }: any) => {
    return postData('staff', `/api/StaffUnavailability/get-staff-unavailability-list`, data);
};

type ManageOrganisationListOptions = {
    mutationConfig?: MutationConfig<any>;
};

export const useGetUnavailabilityRequest = ({
    mutationConfig,
}: ManageOrganisationListOptions = {}) => {
    const { onSuccess, ...restConfig } = mutationConfig || {};

    return useMutation({
        onSuccess: (...args) => {
            onSuccess?.(...args);
        },
        ...restConfig,
        mutationFn: getUnavailabilityRequest,
    });
};

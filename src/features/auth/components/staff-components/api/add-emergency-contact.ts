import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const addEmergencyContact = ({ data }: any) => {
    return postData('staff', `/add-staff-manual-emergency-contact`, data);
};

type AddEmergencyListOptions = {
    mutationConfig?: MutationConfig<any>;
};

export const useAddEmergencyContact = ({
    mutationConfig,
}: AddEmergencyListOptions = {}) => {
    const { onSuccess, ...restConfig } = mutationConfig || {};

    return useMutation({
        onSuccess: (...args) => {
            onSuccess?.(...args);
        },
        ...restConfig,
        mutationFn: addEmergencyContact,
    });
};

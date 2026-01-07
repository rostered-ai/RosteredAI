import { useState, useEffect } from 'react';

type MutationHook<T, Q> = (config: {
    mutationConfig: {
        onSuccess: (data: any) => void;
        onError: () => void;
    };
}) => {
    mutate: (params: { data: Q }) => void;
    isPending: boolean;
};

export function useDataFetch<T, Q>(
    mutationHook: MutationHook<T, Q>,
    dataKey: string,
    totalKey: string,
    buildPayload?: () => Q,
    dependencies: any[] = []
) {
    const [data, setData] = useState<T[]>([]);
    const [total, setTotal] = useState(0);

    const mutation = mutationHook({
        mutationConfig: {
            onSuccess: (response: any) => {
                setData(response[dataKey] || []);
                setTotal(response[totalKey] || 0);
            },
            onError: () => {
                setData([]);
                setTotal(0);
            },
        },
    });

    useEffect(() => {
        if (buildPayload) {
            mutation.mutate({ data: buildPayload() });
        }
        // eslint-disable-next-line
    }, dependencies);

    return {
        data,
        setData,
        total,
        setTotal,
        mutate: mutation.mutate,
        isPending: mutation.isPending,
    };
}
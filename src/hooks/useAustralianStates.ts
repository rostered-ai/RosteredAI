import { useState, useEffect } from 'react';
import { getData } from '@/services/apiservices';

interface StateOption {
  label: string;
  value: string;
}

interface UseAustralianStatesReturn {
  states: StateOption[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Custom hook to fetch Australian states from API with fallback to hardcoded values
 * @returns Object containing states array, loading state, error state, and refetch function
 */
export const useAustralianStates = (): UseAustralianStatesReturn => {
  // Fallback states if API fails or returns empty
  const fallbackStates: StateOption[] = [
    { label: 'NSW - New South Wales', value: 'NSW - New South Wales' },
    { label: 'VIC - Victoria', value: 'VIC - Victoria' },
    { label: 'QLD - Queensland', value: 'QLD - Queensland' },
    { label: 'SA - South Australia', value: 'SA - South Australia' },
    { label: 'WA - Western Australia', value: 'WA - Western Australia' },
    { label: 'TAS - Tasmania', value: 'TAS - Tasmania' },
    { label: 'NT - Northern Territory', value: 'NT - Northern Territory' },
    {
      label: 'ACT - Australian Capital Territory',
      value: 'ACT - Australian Capital Territory',
    },
  ];

  const [states, setStates] = useState<StateOption[]>(fallbackStates);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStates = async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getData(
        'staff',
        '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B', //3
      );

      if (Array.isArray(result) && result.length > 0) {
        // Map API result to {label, value} format
        const mappedStates = result.map((state: any) => ({
          label: state.name,
          value: state.name,
        }));
        setStates(mappedStates);
      } else {
        // If API returns empty array, use fallback
        setStates(fallbackStates);
      }
    } catch (err) {
      // If API fails, use fallback and set error
      setError(err instanceof Error ? err.message : 'Failed to fetch states');
      setStates(fallbackStates);
      console.warn(
        'Failed to fetch Australian states from API, using fallback states:',
        err,
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStates();
  }, []);

  return {
    states,
    isLoading,
    error,
    refetch: fetchStates,
  };
};

export default useAustralianStates;

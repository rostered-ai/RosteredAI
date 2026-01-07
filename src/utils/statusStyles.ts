export const getStatusStyle = (status?: string) => {
  const COLORS: Record<string, string> = {
    pending: '#FFB200',
    'in progress': '#FFB200',
    signed: '#16C47F',
    withdraw: '#FF204E',
    completed: '#01ADEF',
    complete: '#01ADEF',
  };

  const normalized = (status || '').toLowerCase();
  const borderColor = COLORS[normalized] || '#01ADEF';

  return {
    border: `1px solid ${borderColor}`,
    borderRadius: '50px',
    padding: '4px 12px',
    display: 'inline-block',
    fontSize: '12px',
    fontWeight: '500',
    color: borderColor,
    backgroundColor: 'transparent',
  };
};

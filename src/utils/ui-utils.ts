export function getButtonClass(variant?: string) {
  switch (variant) {
    case 'primary':
      return 'btn-primary';
    case 'dark':
      return 'btn-dark';
    case 'danger':
      return 'btn-danger';
    case 'light':
      return 'btn-light';
    case 'light-red':
      return 'btn-light-red';
    case 'light-dark':
      return 'btn-light-dark';
    case 'green':
      return 'btn-green';
    case 'warning':
      return 'btn-warning';
    case 'outline-primary':
      return 'btn-outline-primary';
    case 'outline-dark':
      return 'btn-outline-dark';
    case 'outline-green':
      return 'btn-outline-green';
    case 'outline-danger':
      return 'btn-outline-danger';
    case 'outline-warning':
      return 'btn-outline-warning';
    case 'none':
      return 'btn-outline-dark btn-none';
    default:
      return 'btn-default';
  }
}

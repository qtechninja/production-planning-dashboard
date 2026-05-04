export default function Badge({ children, variant = 'primary' }) {
  const variants = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    gray: 'badge bg-gray-100 text-gray-700',
  };
  return (
    <span className={variants[variant] || variants.primary}>
      {children}
    </span>
  );
}

export function RagBadge({ status }) {
  if (status === 'RED') return <Badge variant="danger">RED</Badge>;
  if (status === 'AMBER') return <Badge variant="warning">AMBER</Badge>;
  return <Badge variant="success">GREEN</Badge>;
}

export function StatusBadge({ status }) {
  const map = {
    healthy: { variant: 'success', label: 'Healthy' },
    warning: { variant: 'warning', label: 'Warning' },
    error: { variant: 'danger', label: 'Error' },
    syncing: { variant: 'primary', label: 'Syncing' },
    active: { variant: 'success', label: 'Active' },
    completed: { variant: 'gray', label: 'Completed' },
    paused: { variant: 'warning', label: 'Paused' },
  };
  const { variant, label } = map[status] || { variant: 'gray', label: status };
  return <Badge variant={variant}>{label}</Badge>;
}

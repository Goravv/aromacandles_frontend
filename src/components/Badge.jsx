export default function Badge({ type = 'default', children, className = '' }) {
  const baseClasses = 'inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold';
  const typeClasses = {
    default: 'bg-sage/10 text-sage-dark border border-sage/20',
    success: 'bg-success/10 text-success border border-success/20',
    warning: 'bg-warning/10 text-warning border border-warning/20',
    error: 'bg-error/10 text-error border border-error/20',
    'handmade': 'bg-gold/10 text-gold border border-gold/20',
    'natural-wax': 'bg-sage/10 text-sage-dark border border-sage/20',
    'eco-friendly': 'bg-success/10 text-success border border-success/20',
  };

  return (
    <span className={`${baseClasses} ${typeClasses[type] || typeClasses.default} ${className}`}>
      {children}
    </span>
  );
}

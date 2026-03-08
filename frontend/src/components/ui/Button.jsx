export default function Button({ children, variant = 'primary', className = '', disabled, ...props }) {
  const base = 'px-4 py-2 rounded-lg font-medium transition disabled:opacity-50';
  const variants = {
    primary: 'bg-amdocs-teal text-white hover:bg-amdocs-blue',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    outline: 'border-2 border-amdocs-teal text-amdocs-teal hover:bg-amdocs-light',
  };
  return (
    <button className={`${base} ${variants[variant] || variants.primary} ${className}`} disabled={disabled} {...props}>
      {children}
    </button>
  );
}

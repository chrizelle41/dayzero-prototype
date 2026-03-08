export default function Spinner({ className = '' }) {
  return (
    <div className={`inline-block w-8 h-8 border-2 border-amdocs-teal border-t-transparent rounded-full animate-spin ${className}`} />
  );
}

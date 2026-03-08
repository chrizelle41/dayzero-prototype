export default function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amdocs-teal focus:border-amdocs-teal outline-none ${className}`}
      {...props}
    />
  );
}

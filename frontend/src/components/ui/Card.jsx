export default function Card({ children, className = '', ...props }) {
  return (
    <div className={`bg-white rounded-xl shadow-md border border-gray-100 p-6 ${className}`} {...props}>
      {children}
    </div>
  );
}

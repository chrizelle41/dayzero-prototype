export default function Toast({ message, type = 'info', onClose }) {
  const colors = { success: 'bg-green-100 text-green-800', error: 'bg-red-100 text-red-800', info: 'bg-blue-100 text-blue-800' };
  return (
    <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg ${colors[type]}`} role="alert">
      {message}
      {onClose && (
        <button type="button" className="ml-2 font-bold" onClick={onClose} aria-label="Close">
          ×
        </button>
      )}
    </div>
  );
}

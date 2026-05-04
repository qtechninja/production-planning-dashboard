export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}

export function InlineSpinner({ className = 'w-4 h-4' }) {
  return (
    <span className={`inline-block border-2 border-current border-t-transparent rounded-full animate-spin ${className}`} />
  );
}

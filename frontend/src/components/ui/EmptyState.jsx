import { Inbox } from 'lucide-react';

export default function EmptyState({ message = 'No items found', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full">
        <Inbox className="w-6 h-6 text-gray-400" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-gray-900">{message}</p>
        {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
      </div>
      {action && action}
    </div>
  );
}

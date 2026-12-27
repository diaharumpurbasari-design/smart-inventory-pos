import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
      <div className="w-12 h-12 rounded-2xl bg-[#FFF3DF] border border-[#F5DCA3] flex items-center justify-center text-[#8D5E3C] mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-sm font-bold text-[#4A3323]">{title}</p>
      {description && <p className="text-xs text-[#9A7E66] mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

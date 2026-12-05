import { X, Receipt } from 'lucide-react';
import { GroupExpenseForm, type GroupMemberOption } from './GroupExpenseForm';

interface AddGroupExpenseModalProps {
  open: boolean;
  onClose: () => void;
  groupId: string;
  members: GroupMemberOption[];
  currentUserId: string;
  currencyCode?: string;
  onAdded: () => void;
}

export function AddGroupExpenseModal({
  open,
  onClose,
  groupId,
  members,
  currentUserId,
  currencyCode = 'INR',
  onAdded,
}: AddGroupExpenseModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Add Group Bill</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <GroupExpenseForm
          groupId={groupId}
          members={members}
          currentUserId={currentUserId}
          currencyCode={currencyCode}
          onSuccess={() => {
            onAdded();
            onClose();
          }}
        />
      </div>
    </div>
  );
}

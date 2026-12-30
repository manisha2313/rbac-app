import { Loader2, Trash2 } from "lucide-react";
import ModalShell from "../ui/ModalShell";

function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}) {
  if (!isOpen) return null;

  return (
    <ModalShell
      titleId="confirmation-modal-title"
      title="Delete this user?"
      description="This action cannot be undone."
      icon={<Trash2 aria-hidden="true" />}
      tone="danger"
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      <p className="text-sm leading-relaxed text-muted">
        The account will be permanently removed and its access revoked
        immediately.
      </p>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onClose}
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onConfirm}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="spinner" aria-hidden="true" />
              Deleting...
            </>
          ) : (
            <>
              <Trash2 aria-hidden="true" />
              Delete user
            </>
          )}
        </button>
      </div>
    </ModalShell>
  );
}

export default ConfirmationModal;

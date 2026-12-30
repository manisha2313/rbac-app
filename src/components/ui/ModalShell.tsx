import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalShellProps {
  titleId: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  tone?: "primary" | "danger";
  onClose: () => void;
  maxWidthClass?: string;
  children: ReactNode;
}

function ModalShell({
  titleId,
  title,
  description,
  icon,
  tone = "primary",
  onClose,
  maxWidthClass = "max-w-lg",
  children,
}: ModalShellProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`modal-panel ${maxWidthClass}`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            {icon && (
              <span
                className={`icon-tile ${tone === "danger" ? "tone-danger" : ""}`}
              >
                {icon}
              </span>
            )}
            <div>
              <h2 id={titleId} className="modal-title text-2xl leading-tight">
                {title}
              </h2>
              {description && (
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {description}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="btn btn-ghost btn-sm btn-icon -mr-1 -mt-1"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {children}
      </section>
    </div>
  );
}

export default ModalShell;

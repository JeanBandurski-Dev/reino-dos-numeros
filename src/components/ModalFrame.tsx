import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalFrameProps {
  titleId: string;
  descriptionId?: string;
  onClose: () => void;
  className?: string;
  closeLabel?: string;
  children: ReactNode;
}

export default function ModalFrame({
  titleId,
  descriptionId,
  onClose,
  className = "simple-modal",
  closeLabel = "Fechar janela",
  children
}: ModalFrameProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      if (previouslyFocused && typeof previouslyFocused.focus === "function") {
        previouslyFocused.focus();
      }
    };
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        ref={dialogRef}
        className={className}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="icon-button modal-close"
          onClick={onClose}
          aria-label={closeLabel}
        >
          <X size={20} aria-hidden="true" />
        </button>
        {children}
      </section>
    </div>
  );
}

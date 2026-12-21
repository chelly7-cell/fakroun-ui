
"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export type DialogSize = "sm" | "default" | "lg" | "xl";

export interface DialogProps {
  trigger?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: DialogSize;
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  className?: string;
  overlayClassName?: string;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export function Dialog({
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "default",
  showCloseButton = true,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  className = "",
  overlayClassName = "",
}: DialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const mounted = React.useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();

  const changeOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setInternalOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange]
  );

  const closeDialog = React.useCallback(() => {
    changeOpen(false);
  }, [changeOpen]);

  React.useEffect(() => {
    if (!isOpen || !mounted) return;

    const previousActiveElement = document.activeElement as HTMLElement | null;
    const triggerElement = triggerRef.current;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const focusDialog = () => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      const firstFocusable = dialog.querySelector<HTMLElement>(
        FOCUSABLE_SELECTOR
      );

      (firstFocusable ?? dialog).focus();
    };

    const frame = window.requestAnimationFrame(focusDialog);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && closeOnEscape) {
        event.preventDefault();
        closeDialog();
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      );

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);

      if (previousActiveElement?.isConnected) {
        previousActiveElement.focus();
      } else {
        triggerElement?.focus();
      }
    };
  }, [isOpen, mounted, closeOnEscape, closeDialog]);

  const handleOverlayMouseDown = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    if (
      closeOnOverlayClick &&
      event.target === event.currentTarget
    ) {
      closeDialog();
    }
  };

  return (
    <>
      {trigger && (
        <button
          ref={triggerRef}
          type="button"
          className="fui-dialog-trigger"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={() => changeOpen(true)}
        >
          {trigger}
        </button>
      )}

      {mounted &&
        isOpen &&
        createPortal(
          <div
            className={`fui-dialog-overlay ${overlayClassName}`}
            onMouseDown={handleOverlayMouseDown}
          >
            <div
              ref={dialogRef}
              className={`fui-dialog fui-dialog-${size} ${className}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby={title ? titleId : undefined}
              aria-describedby={description ? descriptionId : undefined}
              tabIndex={-1}
            >
              {(title || description || showCloseButton) && (
                <div className="fui-dialog-header">
                  <div className="fui-dialog-heading">
                    {title && (
                      <h2 id={titleId} className="fui-dialog-title">
                        {title}
                      </h2>
                    )}

                    {description && (
                      <p
                        id={descriptionId}
                        className="fui-dialog-description"
                      >
                        {description}
                      </p>
                    )}
                  </div>

                  {showCloseButton && (
                    <button
                      type="button"
                      className="fui-dialog-close"
                      onClick={closeDialog}
                      aria-label="Close dialog"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              )}

              <div className="fui-dialog-content">{children}</div>

              {footer && (
                <div className="fui-dialog-footer">{footer}</div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export default Dialog;

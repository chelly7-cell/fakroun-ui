
"use client";

import * as React from "react";

export type TooltipSide = "top" | "bottom" | "left" | "right";
export type TooltipSize = "sm" | "default" | "lg";

export interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: TooltipSide;
  size?: TooltipSize;
  delay?: number;
  disabled?: boolean;
  showArrow?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      children,
      content,
      side = "top",
      size = "default",
      delay = 300,
      disabled = false,
      showArrow = true,
      open,
      defaultOpen = false,
      onOpenChange,
      className = "",
    },
    forwardedRef
  ) => {
    const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
    const [position, setPosition] = React.useState<TooltipSide>(side);
    const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
      null
    );
    const rootRef = React.useRef<HTMLDivElement>(null);

    const isControlled = open !== undefined;
    const isOpen = isControlled ? open : internalOpen;

    const updateOpen = React.useCallback(
      (nextOpen: boolean) => {
        if (!isControlled) {
          setInternalOpen(nextOpen);
        }
        onOpenChange?.(nextOpen);
      },
      [isControlled, onOpenChange]
    );

    const clearTimer = React.useCallback(() => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }, []);

    const openTooltip = React.useCallback(() => {
      if (disabled) return;

      clearTimer();

      timeoutRef.current = setTimeout(() => {
        updateOpen(true);
      }, Math.max(0, delay));
    }, [clearTimer, delay, disabled, updateOpen]);

    const closeTooltip = React.useCallback(() => {
      clearTimer();
      updateOpen(false);
    }, [clearTimer, updateOpen]);

    React.useEffect(() => {
      return () => clearTimer();
    }, [clearTimer]);

    React.useEffect(() => {
      setPosition(side);
    }, [side]);

    const handleKeyDown = (event: React.KeyboardEvent) => {
      if (event.key === "Escape") {
        closeTooltip();
      }
    };

    return (
      <div
        ref={(node) => {
          rootRef.current = node;

          if (typeof forwardedRef === "function") {
            forwardedRef(node);
          } else if (forwardedRef) {
            forwardedRef.current = node;
          }
        }}
        className={`fui-tooltip-root ${className}`}
        onMouseEnter={openTooltip}
        onMouseLeave={closeTooltip}
        onFocus={openTooltip}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            closeTooltip();
          }
        }}
        onKeyDown={handleKeyDown}
      >
        <span
          className="fui-tooltip-trigger"
          aria-describedby={isOpen ? "fui-tooltip-content" : undefined}
        >
          {children}
        </span>

        {!disabled && isOpen && (
          <div
            id="fui-tooltip-content"
            ref={undefined}
            role="tooltip"
            className={`fui-tooltip fui-tooltip-${position} fui-tooltip-${size}`}
          >
            {content}

            {showArrow && <span className="fui-tooltip-arrow" />}
          </div>
        )}
      </div>
    );
  }
);

Tooltip.displayName = "Tooltip";

export { Tooltip };

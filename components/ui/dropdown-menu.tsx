
"use client";

import * as React from "react";

export interface DropdownMenuItem {
  label?: React.ReactNode;
  icon?: React.ReactNode;
  shortcut?: string;
  href?: string;
  disabled?: boolean;
  destructive?: boolean;
  type?: "item" | "separator";
  onSelect?: () => void;
}

export type DropdownMenuAlign = "start" | "end";

export interface DropdownMenuProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  trigger: React.ReactNode;
  items: DropdownMenuItem[];
  align?: DropdownMenuAlign;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnSelect?: boolean;
}

const DropdownMenu = React.forwardRef<HTMLDivElement, DropdownMenuProps>(
  (
    {
      trigger,
      items,
      align = "start",
      open,
      defaultOpen = false,
      onOpenChange,
      closeOnSelect = true,
      className,
      ...props
    },
    forwardedRef
  ) => {
    const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
    const isControlled = open !== undefined;
    const isOpen = isControlled ? open : internalOpen;

    const rootRef = React.useRef<HTMLDivElement>(null);
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const menuRef = React.useRef<HTMLDivElement>(null);

    const menuId = React.useId();

    React.useImperativeHandle(forwardedRef, () => rootRef.current!);

    const updateOpen = React.useCallback(
      (nextOpen: boolean) => {
        if (!isControlled) setInternalOpen(nextOpen);
        onOpenChange?.(nextOpen);
      },
      [isControlled, onOpenChange]
    );

    const enabledItems = React.useMemo(
      () =>
        items
          .map((item, index) => ({ item, index }))
          .filter(
            ({ item }) =>
              item.type !== "separator" && !item.disabled
          ),
      [items]
    );

    const focusItem = (index: number) => {
      const buttons =
        menuRef.current?.querySelectorAll<HTMLElement>(
          '[role="menuitem"]:not([aria-disabled="true"])'
        );

      buttons?.[index]?.focus();
    };

    React.useEffect(() => {
      if (!isOpen) return;

      const handleOutsideClick = (event: PointerEvent) => {
        if (
          rootRef.current &&
          !rootRef.current.contains(event.target as Node)
        ) {
          updateOpen(false);
        }
      };

      document.addEventListener("pointerdown", handleOutsideClick);

      return () => {
        document.removeEventListener("pointerdown", handleOutsideClick);
      };
    }, [isOpen, updateOpen]);

    React.useEffect(() => {
      if (isOpen) {
        requestAnimationFrame(() => focusItem(0));
      }
    }, [isOpen]);

    const handleTriggerKeyDown = (
      event: React.KeyboardEvent<HTMLButtonElement>
    ) => {
      if (
        event.key === "ArrowDown" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        updateOpen(true);
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        updateOpen(true);
        requestAnimationFrame(() => {
          focusItem(enabledItems.length - 1);
        });
      }
    };

    const handleMenuKeyDown = (
      event: React.KeyboardEvent<HTMLDivElement>
    ) => {
      const buttons = Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>(
          '[role="menuitem"]:not([aria-disabled="true"])'
        ) ?? []
      );

      const currentIndex = buttons.indexOf(
        document.activeElement as HTMLElement
      );

      if (!buttons.length) return;

      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          buttons[(currentIndex + 1) % buttons.length]?.focus();
          break;

        case "ArrowUp":
          event.preventDefault();
          buttons[
            (currentIndex - 1 + buttons.length) % buttons.length
          ]?.focus();
          break;

        case "Home":
          event.preventDefault();
          buttons[0]?.focus();
          break;

        case "End":
          event.preventDefault();
          buttons[buttons.length - 1]?.focus();
          break;

        case "Escape":
          event.preventDefault();
          updateOpen(false);
          triggerRef.current?.focus();
          break;

        case "Tab":
          updateOpen(false);
          break;
      }
    };

    const handleItemSelect = (item: DropdownMenuItem) => {
      if (item.disabled || item.type === "separator") return;

      item.onSelect?.();

      if (closeOnSelect) {
        updateOpen(false);
        triggerRef.current?.focus();
      }
    };

    return (
      <div
        ref={rootRef}
        className={[
          "fui-dropdown-menu",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        <button
          ref={triggerRef}
          type="button"
          className="fui-dropdown-trigger"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => updateOpen(!isOpen)}
          onKeyDown={handleTriggerKeyDown}
        >
          {trigger}
        </button>

        {isOpen && (
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-orientation="vertical"
            className={[
              "fui-dropdown-content",
              `fui-dropdown-align-${align}`,
            ].join(" ")}
            onKeyDown={handleMenuKeyDown}
          >
            {items.map((item, index) => {
              if (item.type === "separator") {
                return (
                  <div
                    key={`separator-${index}`}
                    role="separator"
                    className="fui-dropdown-separator"
                  />
                );
              }

              const itemClassName = [
                "fui-dropdown-item",
                item.disabled ? "fui-dropdown-item-disabled" : "",
                item.destructive ? "fui-dropdown-item-destructive" : "",
              ]
                .filter(Boolean)
                .join(" ");

              const itemContent = (
                <>
                  <span className="fui-dropdown-item-main">
                    {item.icon && (
                      <span className="fui-dropdown-item-icon">
                        {item.icon}
                      </span>
                    )}
                    <span>{item.label}</span>
                  </span>

                  {item.shortcut && (
                    <span className="fui-dropdown-shortcut">
                      {item.shortcut}
                    </span>
                  )}
                </>
              );

              if (item.href && !item.disabled) {
                return (
                  <a
                    key={`${index}-${item.href}`}
                    href={item.href}
                    role="menuitem"
                    className={itemClassName}
                    onClick={() => handleItemSelect(item)}
                  >
                    {itemContent}
                  </a>
                );
              }

              return (
                <button
                  key={`${index}-${String(item.label ?? "item")}`}
                  type="button"
                  role="menuitem"
                  tabIndex={item.disabled ? -1 : undefined}
                  aria-disabled={item.disabled || undefined}
                  className={itemClassName}
                  disabled={item.disabled}
                  onClick={() => handleItemSelect(item)}
                >
                  {itemContent}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }
);

DropdownMenu.displayName = "DropdownMenu";

export { DropdownMenu };

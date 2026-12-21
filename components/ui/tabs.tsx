
"use client";

import * as React from "react";

export type TabsVariant = "default" | "underline" | "pills";
export type TabsSize = "sm" | "default" | "lg";

export interface TabItem {
  label: string;
  value: string;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: TabsVariant;
  size?: TabsSize;
  listClassName?: string;
  triggerClassName?: string;
  contentClassName?: string;
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  (
    {
      items,
      value,
      defaultValue,
      onValueChange,
      variant = "default",
      size = "default",
      className,
      listClassName,
      triggerClassName,
      contentClassName,
      id,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const tabsId = id || generatedId;

    const enabledItems = items.filter((item) => !item.disabled);
    const initialValue =
      defaultValue && enabledItems.some((item) => item.value === defaultValue)
        ? defaultValue
        : enabledItems[0]?.value ?? "";

    const [internalValue, setInternalValue] = React.useState(initialValue);

    const selectedValue = value !== undefined ? value : internalValue;

    const selectedItem = items.find(
      (item) => item.value === selectedValue && !item.disabled
    );

    const activeValue = selectedItem?.value ?? initialValue;

    const selectTab = (nextValue: string) => {
      const item = items.find((tab) => tab.value === nextValue);

      if (!item || item.disabled) return;

      if (value === undefined) {
        setInternalValue(nextValue);
      }

      onValueChange?.(nextValue);
    };

    const handleKeyDown = (
      event: React.KeyboardEvent<HTMLDivElement>
    ) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      const currentIndex = enabledItems.findIndex(
        (item) => item.value === activeValue
      );

      let nextIndex = currentIndex;

      if (event.key === "ArrowRight") {
        nextIndex = (currentIndex + 1) % enabledItems.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex =
          (currentIndex - 1 + enabledItems.length) % enabledItems.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = enabledItems.length - 1;
      } else {
        return;
      }

      event.preventDefault();

      const nextItem = enabledItems[nextIndex];
      if (!nextItem) return;

      selectTab(nextItem.value);

      document
        .getElementById(`${tabsId}-trigger-${nextItem.value}`)
        ?.focus();
    };

    return (
      <div
        ref={ref}
        id={tabsId}
        className={[
          "fui-tabs",
          `fui-tabs-${variant}`,
          `fui-tabs-${size}`,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        <div
          role="tablist"
          aria-label="Tabs"
          className={["fui-tabs-list", listClassName]
            .filter(Boolean)
            .join(" ")}
          onKeyDown={handleKeyDown}
        >
          {items.map((item) => {
            const isActive = activeValue === item.value;
            const triggerId = `${tabsId}-trigger-${item.value}`;

            return (
              <button
                key={item.value}
                id={triggerId}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`${tabsId}-panel-${item.value}`}
                tabIndex={isActive ? 0 : -1}
                disabled={item.disabled}
                onClick={() => selectTab(item.value)}
                className={[
                  "fui-tabs-trigger",
                  isActive ? "fui-tabs-trigger-active" : "",
                  item.disabled ? "fui-tabs-trigger-disabled" : "",
                  triggerClassName,
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {selectedItem && (
          <div
            id={`${tabsId}-panel-${activeValue}`}
            role="tabpanel"
            aria-labelledby={`${tabsId}-trigger-${activeValue}`}
            tabIndex={0}
            className={["fui-tabs-content", contentClassName]
              .filter(Boolean)
              .join(" ")}
          >
            {selectedItem.content}
          </div>
        )}
      </div>
    );
  }
);

Tabs.displayName = "Tabs";

export { Tabs };


"use client";

import * as React from "react";

export type AccordionType = "single" | "multiple";

export interface AccordionItemData {
  value: string;
  title: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface AccordionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  items: AccordionItemData[];
  type?: AccordionType;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  collapsible?: boolean;
  itemClassName?: string;
  triggerClassName?: string;
  contentClassName?: string;
}

const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  (
    {
      items,
      type = "single",
      value,
      defaultValue,
      onValueChange,
      collapsible = true,
      className,
      itemClassName,
      triggerClassName,
      contentClassName,
      ...props
    },
    ref
  ) => {
    const isControlled = value !== undefined;

    const [internalValue, setInternalValue] = React.useState<
      string | string[]
    >(() => {
      if (defaultValue !== undefined) return defaultValue;
      return type === "multiple" ? [] : "";
    });

    const currentValue = isControlled ? value : internalValue;

    const openValues = React.useMemo(() => {
      if (type === "multiple") {
        return Array.isArray(currentValue) ? currentValue : [];
      }

      return typeof currentValue === "string" && currentValue
        ? [currentValue]
        : [];
    }, [currentValue, type]);

    const updateValue = (nextValue: string | string[]) => {
      if (!isControlled) setInternalValue(nextValue);
      onValueChange?.(nextValue);
    };

    const toggleItem = (itemValue: string) => {
      const isOpen = openValues.includes(itemValue);

      if (type === "multiple") {
        const nextValue = isOpen
          ? openValues.filter((current) => current !== itemValue)
          : [...openValues, itemValue];

        updateValue(nextValue);
        return;
      }

      if (isOpen) {
        if (collapsible) updateValue("");
        return;
      }

      updateValue(itemValue);
    };

    const generatedId = React.useId();

    const handleKeyDown = (
      event: React.KeyboardEvent<HTMLButtonElement>,
      currentIndex: number
    ) => {
      const enabledItems = items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => !item.disabled);

      if (enabledItems.length === 0) return;

      const currentEnabledIndex = enabledItems.findIndex(
        ({ index }) => index === currentIndex
      );

      if (currentEnabledIndex === -1) return;

      let nextIndex: number | undefined;

      switch (event.key) {
        case "ArrowDown":
          nextIndex = (currentEnabledIndex + 1) % enabledItems.length;
          break;
        case "ArrowUp":
          nextIndex =
            (currentEnabledIndex - 1 + enabledItems.length) %
            enabledItems.length;
          break;
        case "Home":
          nextIndex = 0;
          break;
        case "End":
          nextIndex = enabledItems.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();

      const nextItem = enabledItems[nextIndex];
      const nextButton = document.getElementById(
        `${generatedId}-trigger-${nextItem.item.value}`
      );

      nextButton?.focus();
    };

    return (
      <div
        ref={ref}
        className={["fui-accordion", className].filter(Boolean).join(" ")}
        {...props}
      >
        {items.map((item, index) => {
          const isOpen = openValues.includes(item.value);
          const triggerId = `${generatedId}-trigger-${item.value}`;
          const contentId = `${generatedId}-content-${item.value}`;

          return (
            <div
              key={item.value}
              className={[
                "fui-accordion-item",
                isOpen ? "fui-accordion-item-open" : "",
                item.disabled ? "fui-accordion-item-disabled" : "",
                itemClassName,
              ]
                .filter(Boolean)
                .join(" ")}
              data-state={isOpen ? "open" : "closed"}
            >
              <h3 className="fui-accordion-heading">
                <button
                  id={triggerId}
                  type="button"
                  className={[
                    "fui-accordion-trigger",
                    triggerClassName,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                  disabled={item.disabled}
                  onClick={() => toggleItem(item.value)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                >
                  <span className="fui-accordion-title">{item.title}</span>

                  <svg
                    className="fui-accordion-chevron"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m6 9 6 6 6-6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </h3>

              <div
                id={contentId}
                role="region"
                aria-labelledby={triggerId}
                aria-hidden={!isOpen}
                className={[
                  "fui-accordion-content",
                  isOpen ? "fui-accordion-content-open" : "",
                  contentClassName,
                ]
                  .filter(Boolean)
                  .join(" ")}
                inert={!isOpen}
              >
                <div className="fui-accordion-content-inner">
                  {item.content}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);

Accordion.displayName = "Accordion";

export { Accordion };


import * as React from "react";

export interface BreadcrumbItem {
  label: React.ReactNode;
  href?: string;
  current?: boolean;
}

export interface BreadcrumbProps
  extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  maxItems?: number;
}

const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  (
    {
      items,
      separator = "/",
      maxItems,
      className,
      ...props
    },
    ref
  ) => {
    const visibleItems =
      maxItems && maxItems > 1 && items.length > maxItems
        ? [
            items[0],
            { label: "...", current: false },
            ...items.slice(-(maxItems - 1)),
          ]
        : items;

    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={["fui-breadcrumb", className]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        <ol className="fui-breadcrumb-list">
          {visibleItems.map((item, index) => {
            const isLast = index === visibleItems.length - 1;
            const isCurrent = item.current || isLast;
            const isEllipsis = item.label === "...";

            return (
              <li
                key={`${index}-${String(item.href ?? "")}`}
                className="fui-breadcrumb-item"
              >
                {isCurrent || !item.href || isEllipsis ? (
                  <span
                    className={[
                      "fui-breadcrumb-label",
                      isCurrent ? "fui-breadcrumb-current" : "",
                      isEllipsis ? "fui-breadcrumb-ellipsis" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-current={isCurrent ? "page" : undefined}
                  >
                    {item.label}
                  </span>
                ) : (
                  <a
                    href={item.href}
                    className="fui-breadcrumb-link"
                  >
                    {item.label}
                  </a>
                )}

                {!isLast && (
                  <span
                    className="fui-breadcrumb-separator"
                    aria-hidden="true"
                  >
                    {separator}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }
);

Breadcrumb.displayName = "Breadcrumb";

export { Breadcrumb };

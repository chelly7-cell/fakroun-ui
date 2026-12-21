
"use client";

import * as React from "react";

export type PaginationSize = "sm" | "default" | "lg";

export interface PaginationProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  totalPages: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  siblingCount?: number;
  showEdges?: boolean;
  size?: PaginationSize;
  previousLabel?: string;
  nextLabel?: string;
}

type PaginationItem = number | "ellipsis-start" | "ellipsis-end";

function getPaginationItems(
  currentPage: number,
  totalPages: number,
  siblingCount: number,
  showEdges: boolean
): PaginationItem[] {
  const totalNumbers = siblingCount * 2 + 5;

  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  const items: PaginationItem[] = [];

  if (showEdges) items.push(1);

  if (!showLeftEllipsis) {
    const end = Math.min(
      siblingCount * 2 + (showEdges ? 3 : 4),
      totalPages
    );

    for (let page = showEdges ? 2 : 1; page <= end; page++) {
      items.push(page);
    }
  } else {
    if (!showEdges) {
      items.push(1);
    }

    items.push("ellipsis-start");

    for (let page = leftSibling; page <= rightSibling; page++) {
      items.push(page);
    }
  }

  if (!showRightEllipsis) {
    const start = showLeftEllipsis
      ? rightSibling + 1
      : Math.max(showEdges ? 1 : 1, totalPages - siblingCount * 2 - 2);

    for (let page = start; page <= totalPages; page++) {
      if (!items.includes(page)) items.push(page);
    }
  } else {
    items.push("ellipsis-end");
    items.push(totalPages);
  }

  return items;
}

const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  (
    {
      totalPages,
      page,
      defaultPage = 1,
      onPageChange,
      siblingCount = 1,
      showEdges = true,
      size = "default",
      previousLabel = "Previous",
      nextLabel = "Next",
      className,
      ...props
    },
    ref
  ) => {
    const isControlled = page !== undefined;

    const [internalPage, setInternalPage] = React.useState(defaultPage);

    const safeTotalPages = Math.max(0, Math.floor(totalPages));
    const currentPage = Math.min(
      Math.max(isControlled ? page : internalPage, 1),
      Math.max(safeTotalPages, 1)
    );

    const items = React.useMemo(
      () =>
        getPaginationItems(
          currentPage,
          safeTotalPages,
          Math.max(0, Math.floor(siblingCount)),
          showEdges
        ),
      [currentPage, safeTotalPages, siblingCount, showEdges]
    );

    const changePage = (nextPage: number) => {
      if (
        nextPage < 1 ||
        nextPage > safeTotalPages ||
        nextPage === currentPage
      ) {
        return;
      }

      if (!isControlled) setInternalPage(nextPage);
      onPageChange?.(nextPage);
    };

    if (safeTotalPages === 0) return null;

    return (
      <nav
        ref={ref}
        aria-label="Pagination"
        className={[
          "fui-pagination",
          `fui-pagination-${size}`,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        <button
          type="button"
          className="fui-pagination-button fui-pagination-direction"
          onClick={() => changePage(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Go to previous page"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m15 18-6-6 6-6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{previousLabel}</span>
        </button>

        <div className="fui-pagination-pages">
          {items.map((item, index) => {
            if (typeof item !== "number") {
              return (
                <span
                  key={`${item}-${index}`}
                  className="fui-pagination-ellipsis"
                  aria-hidden="true"
                >
                  ...
                </span>
              );
            }

            const isActive = item === currentPage;

            return (
              <button
                key={item}
                type="button"
                className={[
                  "fui-pagination-button",
                  "fui-pagination-number",
                  isActive ? "fui-pagination-active" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => changePage(item)}
                aria-label={`Go to page ${item}`}
                aria-current={isActive ? "page" : undefined}
              >
                {item}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="fui-pagination-button fui-pagination-direction"
          onClick={() => changePage(currentPage + 1)}
          disabled={currentPage === safeTotalPages}
          aria-label="Go to next page"
        >
          <span>{nextLabel}</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m9 18 6-6-6-6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </nav>
    );
  }
);

Pagination.displayName = "Pagination";

export { Pagination };


import * as React from "react";

export type SelectSize = "sm" | "default" | "lg";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<
    React.SelectHTMLAttributes<HTMLSelectElement>,
    "size"
  > {
  label?: string;
  description?: string;
  error?: string;
  size?: SelectSize;
  placeholder?: string;
  options?: SelectOption[];
  wrapperClassName?: string;
  children?: React.ReactNode;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      description,
      error,
      size = "default",
      placeholder = "Select an option",
      options,
      wrapperClassName,
      className,
      id,
      disabled,
      required,
      children,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;

    const descriptionId = `${selectId}-description`;
    const errorId = `${selectId}-error`;

    const describedBy = [
      ariaDescribedBy,
      description ? descriptionId : undefined,
      error ? errorId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

    return (
      <div
        className={[
          "fui-select-wrapper",
          `fui-select-wrapper--${size}`,
          disabled ? "fui-select-wrapper--disabled" : "",
          error ? "fui-select-wrapper--error" : "",
          wrapperClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {label && (
          <label
            htmlFor={selectId}
            className="fui-select-label"
          >
            {label}
            {required && (
              <span className="fui-select-required"> *</span>
            )}
          </label>
        )}

        <div className="fui-select-container">
          <select
            {...props}
            ref={ref}
            id={selectId}
            disabled={disabled}
            required={required}
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={describedBy}
            className={[
              "fui-select",
              className,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}

            {options
              ? options.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                  >
                    {option.label}
                  </option>
                ))
              : children}
          </select>

          <span className="fui-select-chevron" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m7 10 5 5 5-5" />
            </svg>
          </span>
        </div>

        {description && (
          <p
            id={descriptionId}
            className="fui-select-description"
          >
            {description}
          </p>
        )}

        {error && (
          <p
            id={errorId}
            className="fui-select-error"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";

export { Select };

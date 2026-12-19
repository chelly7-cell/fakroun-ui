"use client";

import * as React from "react";

export type RadioGroupSize = "sm" | "default" | "lg";
export type RadioGroupOrientation = "vertical" | "horizontal";

export interface RadioGroupOption {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps
  extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange" | "size" | "defaultValue"> {
  label?: string;
  description?: string;
  error?: string;
  size?: RadioGroupSize;
  orientation?: RadioGroupOrientation;
  options: RadioGroupOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  wrapperClassName?: string;
  required?: boolean;
}

const RadioGroup = React.forwardRef<HTMLFieldSetElement, RadioGroupProps>(
  (
    {
      label,
      description,
      error,
      size = "default",
      orientation = "vertical",
      options,
      value,
      defaultValue = "",
      onValueChange,
      disabled = false,
      required = false,
      wrapperClassName,
      className,
      id,
      name,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const groupId = id || generatedId;
    const descriptionId = `${groupId}-description`;
    const errorId = `${groupId}-error`;

    const [internalValue, setInternalValue] = React.useState(defaultValue);

    const selectedValue = value !== undefined ? value : internalValue;

    const handleChange = (nextValue: string) => {
      if (value === undefined) {
        setInternalValue(nextValue);
      }

      onValueChange?.(nextValue);
    };

    const describedBy = [
      description ? descriptionId : null,
      error ? errorId : null,
      props["aria-describedby"],
    ]
      .filter(Boolean)
      .join(" ") || undefined;

    return (
      <fieldset
        ref={ref}
        id={groupId}
        disabled={disabled}
        aria-required={required}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={describedBy}
        className={[
          "fui-radio-group",
          `fui-radio-group-${size}`,
          `fui-radio-group-${orientation}`,
          disabled ? "fui-radio-group-disabled" : "",
          wrapperClassName,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {label && (
          <legend className="fui-radio-group-label">
            {label}
            {required && (
              <span className="fui-radio-group-required"> *</span>
            )}
          </legend>
        )}

        {description && (
          <p id={descriptionId} className="fui-radio-group-description">
            {description}
          </p>
        )}

        <div className="fui-radio-group-options">
          {options.map((option, index) => {
            const optionId = `${groupId}-${index}`;
            const isChecked = selectedValue === option.value;
            const isDisabled = disabled || Boolean(option.disabled);

            return (
              <label
                key={option.value}
                htmlFor={optionId}
                className={[
                  "fui-radio-option",
                  isChecked ? "fui-radio-option-checked" : "",
                  isDisabled ? "fui-radio-option-disabled" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <input
                  id={optionId}
                  type="radio"
                  name={name || groupId}
                  value={option.value}
                  checked={isChecked}
                  disabled={isDisabled}
                  required={required && !isDisabled}
                  onChange={() => handleChange(option.value)}
                  className="fui-radio-input"
                />

                <span className="fui-radio-indicator" aria-hidden="true">
                  <span className="fui-radio-indicator-dot" />
                </span>

                <span className="fui-radio-content">
                  <span className="fui-radio-option-label">
                    {option.label}
                  </span>

                  {option.description && (
                    <span className="fui-radio-option-description">
                      {option.description}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>

        {error && (
          <p id={errorId} className="fui-radio-group-error" role="alert">
            {error}
          </p>
        )}
      </fieldset>
    );
  }
);

RadioGroup.displayName = "RadioGroup";

export { RadioGroup };
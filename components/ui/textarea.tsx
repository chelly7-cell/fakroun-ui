
"use client";

import * as React from "react";

export type TextareaSize = "sm" | "default" | "lg";
export type TextareaResize = "none" | "vertical" | "horizontal" | "both";

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "size"> {
  label?: string;
  description?: string;
  error?: string;
  size?: TextareaSize;
  resize?: TextareaResize;
  showCount?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      description,
      error,
      size = "default",
      resize = "vertical",
      showCount = false,
      maxLength,
      value,
      defaultValue,
      required,
      disabled,
      id,
      className,
      onChange,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;
    const descriptionId = `${textareaId}-description`;
    const errorId = `${textareaId}-error`;

    const initialValue = String(value ?? defaultValue ?? "");
    const [characterCount, setCharacterCount] = React.useState(
      initialValue.length
    );

    React.useEffect(() => {
      if (value !== undefined) {
        setCharacterCount(String(value ?? "").length);
      }
    }, [value]);

    const handleChange = (
      event: React.ChangeEvent<HTMLTextAreaElement>
    ) => {
      setCharacterCount(event.target.value.length);
      onChange?.(event);
    };

    const describedBy = [
      description ? descriptionId : null,
      error ? errorId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

    const textareaClasses = [
      "fui-textarea",
      `fui-textarea--${size}`,
      `fui-textarea--resize-${resize}`,
      error && "fui-textarea--error",
      disabled && "fui-textarea--disabled",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className="fui-textarea-field">
        {label && (
          <label htmlFor={textareaId} className="fui-textarea-label">
            {label}
            {required && (
              <span className="fui-textarea-required" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div className="fui-textarea-wrapper">
          <textarea
            ref={ref}
            id={textareaId}
            className={textareaClasses}
            maxLength={maxLength}
            value={value}
            defaultValue={defaultValue}
            required={required}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            onChange={handleChange}
            {...props}
          />
        </div>

        {(description || error || (showCount && maxLength !== undefined)) && (
          <div className="fui-textarea-footer">
            <div className="fui-textarea-messages">
              {error ? (
                <p id={errorId} className="fui-textarea-message fui-textarea-message--error">
                  {error}
                </p>
              ) : description ? (
                <p id={descriptionId} className="fui-textarea-message">
                  {description}
                </p>
              ) : null}
            </div>

            {showCount && maxLength !== undefined && (
              <span className="fui-textarea-counter" aria-live="polite">
                {characterCount}/{maxLength}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export { Textarea };

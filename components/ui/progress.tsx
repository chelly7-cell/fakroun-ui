
import * as React from "react";

export type ProgressSize = "sm" | "default" | "lg";

export interface ProgressProps
  extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  size?: ProgressSize;
  indicatorColor?: string;
  trackColor?: string;
  showValue?: boolean;
  label?: string;
  indeterminate?: boolean;
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value = 0,
      max = 100,
      size = "default",
      indicatorColor,
      trackColor,
      showValue = false,
      label,
      indeterminate = false,
      className = "",
      style,
      ...props
    },
    ref
  ) => {
    const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
    const safeValue = Number.isFinite(value)
      ? Math.min(Math.max(value, 0), safeMax)
      : 0;
    const percentage = (safeValue / safeMax) * 100;

    return (
      <div className={`fui-progress-wrapper ${className}`}>
        {(label || showValue) && (
          <div className="fui-progress-header">
            {label && <span className="fui-progress-label">{label}</span>}
            {showValue && !indeterminate && (
              <span className="fui-progress-value">
                {Math.round(percentage)}%
              </span>
            )}
          </div>
        )}

        <div
          ref={ref}
          role="progressbar"
          aria-label={label || "Progress"}
          aria-valuemin={indeterminate ? undefined : 0}
          aria-valuemax={indeterminate ? undefined : safeMax}
          aria-valuenow={indeterminate ? undefined : safeValue}
          aria-valuetext={
            indeterminate
              ? "Loading"
              : `${Math.round(percentage)}%`
          }
          className={`fui-progress fui-progress-${size} ${
            indeterminate ? "fui-progress-indeterminate" : ""
          }`}
          style={{
            backgroundColor: trackColor,
            ...style,
          }}
          {...props}
        >
          <div
            className="fui-progress-indicator"
            style={{
              width: indeterminate ? undefined : `${percentage}%`,
              backgroundColor: indicatorColor,
            }}
          />
        </div>
      </div>
    );
  }
);

Progress.displayName = "Progress";

export { Progress };

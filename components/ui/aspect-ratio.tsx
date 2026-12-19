
import * as React from "react";

export interface AspectRatioProps
  extends React.HTMLAttributes<HTMLDivElement> {
  ratio?: number;
}

const AspectRatio = React.forwardRef<HTMLDivElement, AspectRatioProps>(
  ({ ratio = 16 / 9, className, style, children, ...props }, ref) => {
    const validRatio =
      Number.isFinite(ratio) && ratio > 0 ? ratio : 16 / 9;

    return (
      <div
        ref={ref}
        className={["fui-aspect-ratio", className]
          .filter(Boolean)
          .join(" ")}
        style={{
          aspectRatio: String(validRatio),
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

AspectRatio.displayName = "AspectRatio";

export { AspectRatio };

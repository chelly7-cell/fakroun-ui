export interface ComponentPropDocumentation {
  name: string;
  type: string;
  required?: boolean;
  description: string;
  options?: string[];
}

export interface ComponentDocumentation {
  slug: string;
  exports: string[];
  dependencies: string[];
  accessibility: string;
  example: string;
  props: ComponentPropDocumentation[];
}

const prop = (
  name: string,
  type: string,
  description: string,
  required = false,
  options?: string[]
): ComponentPropDocumentation => ({ name, type, description, required, options });

export const componentDocumentation: ComponentDocumentation[] = [
  {
    slug: "accordion",
    exports: ["Accordion", "AccordionProps", "AccordionItemData", "AccordionType"],
    dependencies: ["react"],
    accessibility:
      "Triggers expose expanded state and control their content regions. Arrow keys, Home, and End move between enabled triggers.",
    example: `import { Accordion } from "@/components/ui/accordion";

<Accordion
  items={[
    { value: "details", title: "Details", content: <p>More information.</p> },
  ]}
/>`,
    props: [
      prop("items", "AccordionItemData[]", "Items with value, title, content, and optional disabled state.", true),
      prop("AccordionItemData.value", "string", "Unique value for the item.", true),
      prop("AccordionItemData.title", "React.ReactNode", "Content of the item's trigger.", true),
      prop("AccordionItemData.content", "React.ReactNode", "Content shown when the item is expanded.", true),
      prop("AccordionItemData.disabled", "boolean", "Whether this item can be expanded."),
      prop("type", "AccordionType", "Whether one or multiple items may be expanded.", false, ["single", "multiple"]),
      prop("value", "string | string[]", "Controlled expanded item value or values."),
      prop("defaultValue", "string | string[]", "Initial expanded item value or values."),
      prop("onValueChange", "(value: string | string[]) => void", "Called when the expanded value changes."),
      prop("collapsible", "boolean", "Allows the active item in single mode to collapse."),
      prop("itemClassName", "string", "Class applied to each item."),
      prop("triggerClassName", "string", "Class applied to each trigger."),
      prop("contentClassName", "string", "Class applied to each content region."),
    ],
  },
  {
    slug: "alert",
    exports: ["Alert", "AlertProps", "AlertVariant"],
    dependencies: ["react"],
    accessibility: "Uses alert semantics for the destructive variant and status semantics for other variants. The dismiss control has an accessible label.",
    example: `import { Alert } from "@/components/ui/alert";

<Alert variant="success" title="Saved" description="Your changes are ready." />`,
    props: [
      prop("variant", "AlertVariant", "Visual and announcement variant.", false, ["default", "info", "success", "warning", "destructive"]),
      prop("title", "string", "Optional alert title."),
      prop("description", "React.ReactNode", "Optional supporting content."),
      prop("icon", "React.ReactNode", "Optional replacement icon."),
      prop("dismissible", "boolean", "Whether to show the dismiss control."),
      prop("onDismiss", "() => void", "Called when the alert is dismissed."),
    ],
  },
  {
    slug: "aspect-ratio",
    exports: ["AspectRatio", "AspectRatioProps"],
    dependencies: ["react"],
    accessibility: "The wrapper does not add a role; provide meaningful semantics and alternative text through its children when needed.",
    example: `import { AspectRatio } from "@/components/ui/aspect-ratio";

<AspectRatio ratio={16 / 9}>
  <div>Content kept at a 16:9 ratio.</div>
</AspectRatio>`,
    props: [
      prop("ratio", "number", "CSS aspect ratio expressed as width divided by height."),
      prop("children", "React.ReactNode", "Content rendered within the ratio wrapper."),
    ],
  },
  {
    slug: "breadcrumb",
    exports: ["Breadcrumb", "BreadcrumbItem", "BreadcrumbProps"],
    dependencies: ["react"],
    accessibility: "Renders a navigation landmark named Breadcrumb and marks the current item with aria-current=\"page\".",
    example: `import { Breadcrumb } from "@/components/ui/breadcrumb";

<Breadcrumb
  items={[
    { label: "Home", href: "/" },
    { label: "Components", current: true },
  ]}
/>`,
    props: [
      prop("items", "BreadcrumbItem[]", "Breadcrumb items with label and optional href or current state.", true),
      prop("BreadcrumbItem.label", "React.ReactNode", "Visible item label.", true),
      prop("BreadcrumbItem.href", "string", "Optional destination for an item."),
      prop("BreadcrumbItem.current", "boolean", "Marks the item as the current page."),
      prop("separator", "React.ReactNode", "Content displayed between items."),
      prop("maxItems", "number", "Maximum visible item count before intermediate items collapse."),
    ],
  },
  {
    slug: "button",
    exports: ["Button", "ButtonProps", "ButtonSize", "ButtonVariant"],
    dependencies: ["react"],
    accessibility: "Retains native button attributes. Loading state sets aria-busy and renders its spinner as decorative.",
    example: `import { Button } from "@/components/ui/button";

<Button variant="default" size="default">Continue</Button>`,
    props: [
      prop("variant", "ButtonVariant", "Visual treatment.", false, ["default", "secondary", "outline", "ghost", "destructive", "link"]),
      prop("size", "ButtonSize", "Button dimensions.", false, ["sm", "default", "lg", "icon"]),
      prop("loading", "boolean", "Shows the loading indicator and busy state."),
      prop("leftIcon", "React.ReactNode", "Optional leading icon."),
      prop("rightIcon", "React.ReactNode", "Optional trailing icon."),
      prop("fullWidth", "boolean", "Makes the button fill its available width."),
    ],
  },
  {
    slug: "card",
    exports: ["Card", "CardProps", "CardHeader", "CardHeaderProps", "CardTitle", "CardTitleProps", "CardDescription", "CardDescriptionProps", "CardContent", "CardContentProps", "CardFooter", "CardFooterProps"],
    dependencies: ["react"],
    accessibility: "Card sections render as div, h3, and paragraph elements. Choose heading levels and landmark semantics appropriate to the surrounding page.",
    example: `import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

<Card>
  <CardHeader><CardTitle>Project</CardTitle></CardHeader>
  <CardContent>Recent activity</CardContent>
</Card>`,
    props: [
      prop("variant", '"default" | "outline" | "ghost"', "Card surface style.", false, ["default", "outline", "ghost"]),
      prop("padding", '"none" | "sm" | "default" | "lg"', "Card padding preset.", false, ["none", "sm", "default", "lg"]),
      prop("CardHeader.children", "React.ReactNode", "Optional header content."),
      prop("CardTitle.children", "React.ReactNode", "Optional title content."),
      prop("CardDescription.children", "React.ReactNode", "Optional description content."),
      prop("CardContent.children", "React.ReactNode", "Optional body content."),
      prop("CardFooter.children", "React.ReactNode", "Optional footer content."),
    ],
  },
  {
    slug: "checkbox",
    exports: ["Checkbox", "CheckboxProps", "CheckboxSize"],
    dependencies: ["react"],
    accessibility: "Uses a native checkbox input. Labels, descriptions, errors, required, disabled, and aria-invalid state are associated with the input.",
    example: `import { Checkbox } from "@/components/ui/checkbox";

<Checkbox label="Accept the terms" />`,
    props: [
      prop("label", "React.ReactNode", "Optional associated label."),
      prop("description", "string", "Optional supporting text."),
      prop("error", "string", "Optional validation message."),
      prop("size", "CheckboxSize", "Checkbox dimensions.", false, ["sm", "default", "lg"]),
      prop("wrapperClassName", "string", "Class applied to the outer wrapper."),
    ],
  },
  {
    slug: "dialog",
    exports: ["Dialog", "DialogProps", "DialogSize"],
    dependencies: ["react", "react-dom"],
    accessibility: "Renders a modal dialog with aria-modal, title and description references when supplied, initial focus handling, focus trapping, and Escape support when enabled.",
    example: `import { Dialog } from "@/components/ui/dialog";

<Dialog trigger="Open dialog" title="Confirm">
  Review this action before continuing.
</Dialog>`,
    props: [
      prop("trigger", "React.ReactNode", "Optional trigger that opens the dialog."),
      prop("open", "boolean", "Controlled open state."),
      prop("defaultOpen", "boolean", "Initial open state for uncontrolled use."),
      prop("onOpenChange", "(open: boolean) => void", "Called when open state changes."),
      prop("title", "React.ReactNode", "Dialog title; used as its accessible name when supplied."),
      prop("description", "React.ReactNode", "Dialog description; referenced for assistive technology when supplied."),
      prop("children", "React.ReactNode", "Dialog body."),
      prop("footer", "React.ReactNode", "Optional footer content."),
      prop("size", "DialogSize", "Dialog width preset.", false, ["sm", "default", "lg", "xl"]),
      prop("showCloseButton", "boolean", "Whether the close control is shown."),
      prop("closeOnOverlayClick", "boolean", "Whether clicking the overlay closes the dialog."),
      prop("closeOnEscape", "boolean", "Whether Escape closes the dialog."),
      prop("className", "string", "Class applied to the dialog panel."),
      prop("overlayClassName", "string", "Class applied to the overlay."),
    ],
  },
  {
    slug: "dropdown-menu",
    exports: ["DropdownMenu", "DropdownMenuItem", "DropdownMenuAlign", "DropdownMenuProps"],
    dependencies: ["react"],
    accessibility: "Uses menu and menuitem roles with trigger expanded state and keyboard navigation. Disabled items expose aria-disabled.",
    example: `import { DropdownMenu } from "@/components/ui/dropdown-menu";

<DropdownMenu
  trigger="Actions"
  items={[{ label: "Edit", onSelect: () => {} }]}
/>`,
    props: [
      prop("trigger", "React.ReactNode", "Menu trigger.", true),
      prop("items", "DropdownMenuItem[]", "Menu entries and separators.", true),
      prop("DropdownMenuItem.label", "React.ReactNode", "Optional item label."),
      prop("DropdownMenuItem.icon", "React.ReactNode", "Optional item icon."),
      prop("DropdownMenuItem.shortcut", "string", "Optional shortcut text."),
      prop("DropdownMenuItem.href", "string", "Optional link destination."),
      prop("DropdownMenuItem.disabled", "boolean", "Whether the item is disabled."),
      prop("DropdownMenuItem.destructive", "boolean", "Whether the item uses destructive styling."),
      prop("DropdownMenuItem.type", '"item" | "separator"', "Whether the entry is an item or separator.", false, ["item", "separator"]),
      prop("DropdownMenuItem.onSelect", "() => void", "Called when the item is selected."),
      prop("align", "DropdownMenuAlign", "Menu alignment relative to the trigger.", false, ["start", "end"]),
      prop("open", "boolean", "Controlled open state."),
      prop("defaultOpen", "boolean", "Initial open state for uncontrolled use."),
      prop("onOpenChange", "(open: boolean) => void", "Called when open state changes."),
      prop("closeOnSelect", "boolean", "Whether selection closes the menu."),
    ],
  },
  {
    slug: "input",
    exports: ["Input", "InputProps", "InputSize"],
    dependencies: ["react"],
    accessibility: "Uses a native input and associates its label, description, and validation message. Error state is reflected through aria-invalid.",
    example: `import { Input } from "@/components/ui/input";

<Input label="Email address" type="email" placeholder="name@example.com" />`,
    props: [
      prop("label", "string", "Optional input label."),
      prop("description", "string", "Optional supporting text."),
      prop("error", "string", "Optional validation message."),
      prop("size", "InputSize", "Input dimensions.", false, ["sm", "default", "lg"]),
      prop("leftElement", "React.ReactNode", "Optional content before the input."),
      prop("rightElement", "React.ReactNode", "Optional content after the input."),
      prop("wrapperClassName", "string", "Class applied to the outer wrapper."),
    ],
  },
  {
    slug: "pagination",
    exports: ["Pagination", "PaginationProps", "PaginationSize"],
    dependencies: ["react"],
    accessibility: "Provides a labeled pagination navigation landmark, accessible previous/next controls, and aria-current=\"page\" for the active page.",
    example: `import { Pagination } from "@/components/ui/pagination";

<Pagination totalPages={12} defaultPage={1} />`,
    props: [
      prop("totalPages", "number", "Total number of pages.", true),
      prop("page", "number", "Controlled current page."),
      prop("defaultPage", "number", "Initial page for uncontrolled use."),
      prop("onPageChange", "(page: number) => void", "Called when the selected page changes."),
      prop("siblingCount", "number", "Number of page buttons shown beside the current page."),
      prop("showEdges", "boolean", "Whether first and last page buttons are shown."),
      prop("size", "PaginationSize", "Pagination control dimensions.", false, ["sm", "default", "lg"]),
      prop("previousLabel", "string", "Accessible label for the previous-page control."),
      prop("nextLabel", "string", "Accessible label for the next-page control."),
    ],
  },
  {
    slug: "progress",
    exports: ["Progress", "ProgressProps", "ProgressSize"],
    dependencies: ["react"],
    accessibility: "Uses role=\"progressbar\" with a label and determinate value attributes; indeterminate mode omits numeric value attributes.",
    example: `import { Progress } from "@/components/ui/progress";

<Progress value={65} label="Upload progress" showValue />`,
    props: [
      prop("value", "number", "Current progress value."),
      prop("max", "number", "Maximum progress value."),
      prop("size", "ProgressSize", "Track thickness.", false, ["sm", "default", "lg"]),
      prop("indicatorColor", "string", "CSS color for the progress indicator."),
      prop("trackColor", "string", "CSS color for the track."),
      prop("showValue", "boolean", "Whether to show the formatted value."),
      prop("label", "string", "Accessible progress label."),
      prop("indeterminate", "boolean", "Whether progress is indeterminate."),
    ],
  },
  {
    slug: "radio-group",
    exports: ["RadioGroup", "RadioGroupOption", "RadioGroupProps", "RadioGroupSize", "RadioGroupOrientation"],
    dependencies: ["react"],
    accessibility: "Groups native radio inputs in a fieldset and provides labels, descriptions, validation state, and required state.",
    example: `import { RadioGroup } from "@/components/ui/radio-group";

<RadioGroup
  label="Billing"
  options={[{ label: "Monthly", value: "monthly" }]}
/>`,
    props: [
      prop("label", "string", "Optional group label."),
      prop("description", "string", "Optional group description."),
      prop("error", "string", "Optional validation message."),
      prop("options", "RadioGroupOption[]", "Radio options with label, value, and optional description or disabled state.", true),
      prop("RadioGroupOption.label", "string", "Visible option label.", true),
      prop("RadioGroupOption.value", "string", "Option value.", true),
      prop("RadioGroupOption.description", "string", "Optional supporting text."),
      prop("RadioGroupOption.disabled", "boolean", "Whether the option is disabled."),
      prop("size", "RadioGroupSize", "Radio control dimensions.", false, ["sm", "default", "lg"]),
      prop("orientation", "RadioGroupOrientation", "Option arrangement.", false, ["vertical", "horizontal"]),
      prop("value", "string", "Controlled selected value."),
      prop("defaultValue", "string", "Initial selected value for uncontrolled use."),
      prop("onValueChange", "(value: string) => void", "Called when the selected value changes."),
      prop("wrapperClassName", "string", "Class applied to the outer wrapper."),
      prop("required", "boolean", "Whether a selection is required."),
    ],
  },
  {
    slug: "select",
    exports: ["Select", "SelectOption", "SelectProps", "SelectSize"],
    dependencies: ["react"],
    accessibility: "Uses a native select element and associates its label, description, and validation message. Error state is exposed to assistive technology.",
    example: `import { Select, type SelectOption } from "@/components/ui/select";

<Select
  label="Plan"
  options={[
    { label: "Starter", value: "starter" },
    { label: "Team", value: "team" },
  ] satisfies SelectOption[]}
/>`,
    props: [
      prop("label", "string", "Optional select label."),
      prop("description", "string", "Optional supporting text."),
      prop("error", "string", "Optional validation message."),
      prop("size", "SelectSize", "Select dimensions.", false, ["sm", "default", "lg"]),
      prop("placeholder", "string", "Placeholder option label."),
      prop("options", "SelectOption[]", "Options rendered by the native select."),
      prop("SelectOption.label", "string", "Visible option label.", true),
      prop("SelectOption.value", "string", "Option value.", true),
      prop("SelectOption.disabled", "boolean", "Whether the option is disabled."),
      prop("wrapperClassName", "string", "Class applied to the outer wrapper."),
      prop("children", "React.ReactNode", "Option elements when not using the options prop."),
    ],
  },
  {
    slug: "separator",
    exports: ["Separator", "SeparatorProps", "SeparatorOrientation"],
    dependencies: ["react"],
    accessibility: "Non-decorative separators expose role=\"separator\" and orientation; decorative separators are hidden from the accessibility tree.",
    example: `import { Separator } from "@/components/ui/separator";

<Separator orientation="horizontal" />`,
    props: [
      prop("orientation", "SeparatorOrientation", "Separator orientation.", false, ["horizontal", "vertical"]),
      prop("decorative", "boolean", "Whether the separator is purely decorative."),
    ],
  },
  {
    slug: "switch",
    exports: ["Switch", "SwitchProps", "SwitchSize"],
    dependencies: ["react"],
    accessibility: "Uses a native checkbox input with switch role and associated label, description, and validation message.",
    example: `import { Switch } from "@/components/ui/switch";

<Switch label="Enable notifications" />`,
    props: [
      prop("label", "React.ReactNode", "Optional associated label."),
      prop("description", "string", "Optional supporting text."),
      prop("error", "string", "Optional validation message."),
      prop("size", "SwitchSize", "Switch dimensions.", false, ["sm", "default", "lg"]),
      prop("wrapperClassName", "string", "Class applied to the outer wrapper."),
    ],
  },
  {
    slug: "tabs",
    exports: ["Tabs", "TabItem", "TabsProps", "TabsVariant", "TabsSize"],
    dependencies: ["react"],
    accessibility: "Uses tablist, tab, and tabpanel roles with selection state, roving tab focus, and keyboard navigation.",
    example: `import { Tabs } from "@/components/ui/tabs";

<Tabs
  items={[
    { label: "Overview", value: "overview", content: <p>Summary</p> },
  ]}
/>`,
    props: [
      prop("items", "TabItem[]", "Tabs with label, value, content, and optional disabled state.", true),
      prop("TabItem.label", "string", "Visible tab label.", true),
      prop("TabItem.value", "string", "Tab value.", true),
      prop("TabItem.content", "React.ReactNode", "Panel content.", true),
      prop("TabItem.disabled", "boolean", "Whether the tab can be selected."),
      prop("value", "string", "Controlled active tab value."),
      prop("defaultValue", "string", "Initial active tab for uncontrolled use."),
      prop("onValueChange", "(value: string) => void", "Called when the active tab changes."),
      prop("variant", "TabsVariant", "Tab list appearance.", false, ["default", "underline", "pills"]),
      prop("size", "TabsSize", "Tab dimensions.", false, ["sm", "default", "lg"]),
      prop("listClassName", "string", "Class applied to the tab list."),
      prop("triggerClassName", "string", "Class applied to each tab trigger."),
      prop("contentClassName", "string", "Class applied to each tab panel."),
    ],
  },
  {
    slug: "textarea",
    exports: ["Textarea", "TextareaProps", "TextareaSize", "TextareaResize"],
    dependencies: ["react"],
    accessibility: "Uses a native textarea and associates its label, description, error, and live character count when enabled.",
    example: `import { Textarea } from "@/components/ui/textarea";

<Textarea label="Message" showCount maxLength={280} />`,
    props: [
      prop("label", "string", "Optional textarea label."),
      prop("description", "string", "Optional supporting text."),
      prop("error", "string", "Optional validation message."),
      prop("size", "TextareaSize", "Textarea dimensions.", false, ["sm", "default", "lg"]),
      prop("resize", "TextareaResize", "Resize behavior.", false, ["none", "vertical", "horizontal", "both"]),
      prop("showCount", "boolean", "Whether to show a character count."),
    ],
  },
  {
    slug: "toast",
    exports: ["ToastProvider", "useToast", "ToastOptions", "ToastVariant"],
    dependencies: ["react"],
    accessibility: "Announcements use polite live status for ordinary variants and assertive alert semantics for destructive notifications. The close button is labeled.",
    example: `import { ToastProvider, useToast } from "@/components/ui/toast";

function SaveButton() {
  const { toast } = useToast();
  return <button onClick={() => toast({ title: "Saved" })}>Save</button>;
}

function App() {
  return <ToastProvider><SaveButton /></ToastProvider>;
}`,
    props: [
      prop("children", "React.ReactNode", "Content rendered within the provider.", true),
      prop("duration", "number", "Default toast duration in milliseconds."),
      prop("limit", "number", "Maximum number of visible toasts."),
      prop("ToastOptions.title", "string", "Notification title.", true),
      prop("ToastOptions.description", "string", "Optional supporting message."),
      prop("ToastOptions.variant", "ToastVariant", "Notification style and announcement urgency.", false, ["default", "success", "warning", "destructive"]),
      prop("ToastOptions.duration", "number", "Duration for this notification in milliseconds."),
    ],
  },
  {
    slug: "tooltip",
    exports: ["Tooltip", "TooltipProps", "TooltipSide", "TooltipSize"],
    dependencies: ["react"],
    accessibility: "Opens on focus as well as pointer interaction, associates visible tooltip content through aria-describedby, and supports Escape.",
    example: `import { Tooltip } from "@/components/ui/tooltip";

<Tooltip content="Save your changes">
  <button>Save</button>
</Tooltip>`,
    props: [
      prop("children", "React.ReactNode", "Trigger content.", true),
      prop("content", "React.ReactNode", "Tooltip content.", true),
      prop("side", "TooltipSide", "Preferred tooltip placement.", false, ["top", "bottom", "left", "right"]),
      prop("size", "TooltipSize", "Tooltip size.", false, ["sm", "default", "lg"]),
      prop("delay", "number", "Opening delay in milliseconds."),
      prop("disabled", "boolean", "Whether tooltip interaction is disabled."),
      prop("showArrow", "boolean", "Whether to show the tooltip arrow."),
      prop("open", "boolean", "Controlled open state."),
      prop("defaultOpen", "boolean", "Initial open state for uncontrolled use."),
      prop("onOpenChange", "(open: boolean) => void", "Called when open state changes."),
      prop("className", "string", "Class applied to the tooltip."),
    ],
  },
];

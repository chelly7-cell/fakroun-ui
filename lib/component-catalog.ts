export interface ComponentCatalogItem {
  name: string;
  slug: string;
  category: string;
  description: string;
}

export const componentCatalog: ComponentCatalogItem[] = [
  {
    name: "Button",
    slug: "button",
    category: "Actions",
    description: "Trigger actions with configurable variants, sizes, and states.",
  },
  {
    name: "Input",
    slug: "input",
    category: "Forms",
    description: "Collect text with labels, descriptions, and validation states.",
  },
  {
    name: "Textarea",
    slug: "textarea",
    category: "Forms",
    description: "Collect multi-line text with optional character limits.",
  },
  {
    name: "Checkbox",
    slug: "checkbox",
    category: "Forms",
    description: "Represent a checked or unchecked form value.",
  },
  {
    name: "Switch",
    slug: "switch",
    category: "Forms",
    description: "Toggle a setting between enabled and disabled states.",
  },
  {
    name: "Select",
    slug: "select",
    category: "Forms",
    description: "Choose an option from a configurable list.",
  },
  {
    name: "Radio Group",
    slug: "radio-group",
    category: "Forms",
    description: "Choose one option from a related group.",
  },
  {
    name: "Card",
    slug: "card",
    category: "Layout",
    description: "Compose content with reusable card sections.",
  },
  {
    name: "Separator",
    slug: "separator",
    category: "Layout",
    description: "Visually divide related content.",
  },
  {
    name: "Aspect Ratio",
    slug: "aspect-ratio",
    category: "Layout",
    description: "Keep media inside a consistent aspect ratio.",
  },
  {
    name: "Tabs",
    slug: "tabs",
    category: "Layout",
    description: "Switch between related panels of content.",
  },
  {
    name: "Accordion",
    slug: "accordion",
    category: "Layout",
    description: "Expand and collapse one or more content sections.",
  },
  {
    name: "Breadcrumb",
    slug: "breadcrumb",
    category: "Navigation",
    description: "Show a user's location within a page hierarchy.",
  },
  {
    name: "Pagination",
    slug: "pagination",
    category: "Navigation",
    description: "Navigate between pages in a result set.",
  },
  {
    name: "Dropdown Menu",
    slug: "dropdown-menu",
    category: "Navigation",
    description: "Open a menu of actions from a trigger.",
  },
  {
    name: "Alert",
    slug: "alert",
    category: "Feedback",
    description: "Present contextual information and status messages.",
  },
  {
    name: "Toast",
    slug: "toast",
    category: "Feedback",
    description: "Show temporary notifications using the toast provider.",
  },
  {
    name: "Progress",
    slug: "progress",
    category: "Feedback",
    description: "Communicate determinate or indeterminate progress.",
  },
  {
    name: "Dialog",
    slug: "dialog",
    category: "Overlay",
    description: "Present modal content with keyboard and focus handling.",
  },
  {
    name: "Tooltip",
    slug: "tooltip",
    category: "Overlay",
    description: "Reveal brief supporting content on interaction.",
  },
];

export const componentCategories = [
  "All Components",
  ...new Set(componentCatalog.map((component) => component.category)),
];

export const featuredComponentSlugs = [
  "button",
  "input",
  "checkbox",
  "card",
  "accordion",
  "dialog",
];

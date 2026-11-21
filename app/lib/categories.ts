import type { Category, CategoryId } from "./types";

// Each category carries the color + note that get stamped on an email.
export const CATEGORIES: Record<CategoryId, Category> = {
  important: {
    id: "important",
    label: "Important",
    note: "Important",
    color: "#b45309",
    tint: "#fef3c7",
    icon: "⭐",
    description: "Needs your attention — work, people you know, deadlines.",
  },
  scam: {
    id: "scam",
    label: "Scam / Phishing",
    note: "Scam",
    color: "#dc2626",
    tint: "#fee2e2",
    icon: "⚠️",
    description: "Likely phishing or fraud. Don't click links.",
  },
  invoice: {
    id: "invoice",
    label: "Invoices & Receipts",
    note: "Invoice",
    color: "#047857",
    tint: "#d1fae5",
    icon: "🧾",
    description: "Bills, receipts and payment confirmations.",
  },
  newsletter: {
    id: "newsletter",
    label: "Newsletters",
    note: "Newsletter",
    color: "#2563eb",
    tint: "#dbeafe",
    icon: "📰",
    description: "Subscriptions and digests you can unsubscribe from.",
  },
  promotion: {
    id: "promotion",
    label: "Promotions",
    note: "Promo",
    color: "#ea580c",
    tint: "#ffedd5",
    icon: "🏷️",
    description: "Sales, deals and marketing offers.",
  },
  social: {
    id: "social",
    label: "Social",
    note: "Social",
    color: "#7c3aed",
    tint: "#ede9fe",
    icon: "💬",
    description: "Notifications from social networks and communities.",
  },
  personal: {
    id: "personal",
    label: "Personal",
    note: "Personal",
    color: "#0d9488",
    tint: "#ccfbf1",
    icon: "✉️",
    description: "Messages from real people writing to you directly.",
  },
  updates: {
    id: "updates",
    label: "Updates",
    note: "Update",
    color: "#475569",
    tint: "#e2e8f0",
    icon: "🔔",
    description: "Account alerts, shipping, app notifications.",
  },
  uncategorized: {
    id: "uncategorized",
    label: "Uncategorized",
    note: "Other",
    color: "#94a3b8",
    tint: "#f1f5f9",
    icon: "📩",
    description: "Not classified yet.",
  },
};

// Order used for the sidebar.
export const CATEGORY_ORDER: CategoryId[] = [
  "important",
  "personal",
  "invoice",
  "newsletter",
  "promotion",
  "social",
  "updates",
  "scam",
  "uncategorized",
];

export function getCategory(id: CategoryId): Category {
  return CATEGORIES[id] ?? CATEGORIES.uncategorized;
}

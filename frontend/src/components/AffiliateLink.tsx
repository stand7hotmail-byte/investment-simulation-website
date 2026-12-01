import type { AffiliateEntry } from "@/lib/affiliate";

export function AffiliateLink({ entry }: { entry: AffiliateEntry }) {
  return (
    <a
      href={entry.href}
      target="_blank"
      rel="sponsored noopener"
      style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}
    >
      <span
        style={{
          fontSize: "0.7rem",
          background: "#fef3c7",
          color: "#92400e",
          borderRadius: "3px",
          padding: "1px 5px",
          marginRight: "6px",
        }}
      >
        PR
      </span>
      {entry.label}
    </a>
  );
}
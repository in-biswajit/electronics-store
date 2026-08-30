import type { SpecificationDTO } from "@/types";

export function SpecificationsTable({ specifications }: { specifications: SpecificationDTO[] }) {
  if (specifications.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      {specifications.map((spec, index) => (
        <div
          key={spec.key}
          className={`grid grid-cols-2 gap-4 px-4 py-3 text-sm ${
            index % 2 === 0 ? "bg-muted/40" : "bg-transparent"
          }`}
        >
          <span className="text-muted-foreground">{spec.key}</span>
          <span className="font-medium text-foreground">{spec.value}</span>
        </div>
      ))}
    </div>
  );
}

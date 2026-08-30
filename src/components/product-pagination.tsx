import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

function buildHref(basePath: string, searchParams: Record<string, string | undefined>, page: number) {
  const params = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function ProductPagination({
  page,
  totalPages,
  basePath,
  searchParams,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const pages = new Set<number>([1, totalPages, page, page - 1, page + 1]);
  const sortedPages = Array.from(pages)
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  return (
    <Pagination>
      <PaginationContent>
        {page > 1 && (
          <PaginationItem>
            <PaginationPrevious href={buildHref(basePath, searchParams, page - 1)} />
          </PaginationItem>
        )}
        {sortedPages.map((p, index) => {
          const prev = sortedPages[index - 1];
          const showEllipsis = prev !== undefined && p - prev > 1;
          return (
            <PaginationItem key={p} className="flex items-center gap-0.5">
              {showEllipsis && <PaginationEllipsis />}
              <PaginationLink href={buildHref(basePath, searchParams, p)} isActive={p === page}>
                {p}
              </PaginationLink>
            </PaginationItem>
          );
        })}
        {page < totalPages && (
          <PaginationItem>
            <PaginationNext href={buildHref(basePath, searchParams, page + 1)} />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
}

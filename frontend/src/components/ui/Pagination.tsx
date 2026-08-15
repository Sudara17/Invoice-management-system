import { Button } from "./Button";

interface PaginationProps {
  pageIndex: number;
  pageCount: number;
  onPageChange: (pageIndex: number) => void;
}

export function Pagination({ pageIndex, pageCount, onPageChange }: PaginationProps) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" onClick={() => onPageChange(Math.max(pageIndex - 1, 0))} disabled={pageIndex === 0}>
        Previous
      </Button>
      <span className="text-sm text-muted-foreground">
        Page {pageIndex + 1} of {pageCount}
      </span>
      <Button variant="outline" onClick={() => onPageChange(Math.min(pageIndex + 1, pageCount - 1))} disabled={pageIndex === pageCount - 1}>
        Next
      </Button>
    </div>
  );
}

import { Table as ReactTable, useReactTable, getCoreRowModel, ColumnDef, flexRender } from "@tanstack/react-table";
import { cn } from "../../lib/cn";

interface TableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
}

export function Table<T>({ columns, data }: TableProps<T>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-background shadow-card">
      <table className="min-w-full divide-y divide-border text-sm">
        <thead className="bg-muted text-left text-xs uppercase tracking-[0.16em] text-muted-foreground">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id} className="px-4 py-3">
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-border bg-background">
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="hover:bg-muted">
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3 align-top">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

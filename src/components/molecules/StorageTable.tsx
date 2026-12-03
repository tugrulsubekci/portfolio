import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { StorageItem } from '@/data/privacy';

const columns = ['Name', 'Type', 'Set by', 'Purpose', 'Kept for'];
const cell = 'px-4 py-3.5 align-top whitespace-normal first:pl-0';

/** The cookies and local-storage keys a visitor's browser holds, on /privacy. Scrolls sideways on narrow screens (a focusable region, so keyboards can scroll it). */
export const StorageTable = ({ items }: { items: StorageItem[] }) => (
  <Table scrollLabel="Cookies and storage" className="min-w-[640px] text-[15px]">
    <TableHeader>
      <TableRow className="border-line-strong hover:bg-transparent">
        {columns.map((col) => (
          <TableHead
            key={col}
            className="h-auto px-4 py-3.5 font-mono text-xs font-normal tracking-[0.1em] text-faint uppercase first:pl-0"
          >
            {col}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
    <TableBody className="[&_tr:last-child]:border-b">
      {items.map((item) => (
        <TableRow key={item.name} className="border-line hover:bg-transparent">
          <TableCell className={`${cell} font-mono text-[13px] text-strong`}>{item.name}</TableCell>
          <TableCell className={`${cell} text-body`}>{item.kind}</TableCell>
          <TableCell className={`${cell} text-body`}>{item.setBy}</TableCell>
          <TableCell className={`${cell} text-body`}>{item.purpose}</TableCell>
          <TableCell className={`${cell} text-body`}>{item.kept}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

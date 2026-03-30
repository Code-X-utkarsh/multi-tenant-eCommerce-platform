import { TopProductItem } from '../lib/api';

type TopProductsTableProps = {
  items: TopProductItem[];
  isLoading?: boolean;
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);
}

export function TopProductsTable({ items, isLoading = false }: TopProductsTableProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Top Products</h2>

      {isLoading ? <div className="mt-4 h-56 animate-pulse rounded-md bg-slate-100" /> : null}

      {!isLoading && items.length === 0 ? (
        <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-6 text-center text-sm text-slate-500">
          No product purchases found.
        </div>
      ) : null}

      {!isLoading && items.length > 0 ? (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="pb-2">Product</th>
                <th className="pb-2 text-right">Purchases</th>
                <th className="pb-2 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.product_id} className="border-t border-slate-100 text-slate-700">
                  <td className="py-2 font-medium text-slate-900">{item.product_id}</td>
                  <td className="py-2 text-right">{item.purchases}</td>
                  <td className="py-2 text-right">{formatCurrency(item.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}


import { RecentActivityItem } from '../lib/api';

type RecentActivityListProps = {
  items: RecentActivityItem[];
  isLoading?: boolean;
};

function formatDate(value: string): string {
  const date = new Date(value);
  return date.toLocaleString();
}

export function RecentActivityList({ items, isLoading = false }: RecentActivityListProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Recent Activity</h2>
      {isLoading ? <div className="mt-4 h-56 animate-pulse rounded-md bg-slate-100" /> : null}

      {!isLoading && items.length === 0 ? (
        <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-6 text-center text-sm text-slate-500">
          No recent activity found.
        </div>
      ) : null}

      {!isLoading && items.length > 0 ? (
        <ul className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
          {items.map((item) => (
            <li key={item.event_id} className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-700">
              <p className="font-medium capitalize text-slate-900">{item.event_type.replaceAll('_', ' ')}</p>
              <p className="text-xs text-slate-500">{formatDate(item.timestamp)}</p>
              <p className="text-xs text-slate-600">
                {item.product_id ? `Product: ${item.product_id}` : 'No product attached'}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}


type MetricsCardProps = {
  title: string;
  value: string;
  percentage?: string;
  subtitle?: string;
  isLoading?: boolean;
};

export function MetricsCard({ title, value, percentage, subtitle, isLoading = false }: MetricsCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{title}</p>
      {isLoading ? (
        <div className="mt-3 h-8 w-28 animate-pulse rounded bg-slate-200" />
      ) : (
        <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
      )}
      {!isLoading && (percentage || subtitle) ? (
        <p className="mt-2 text-xs text-slate-500">{percentage ?? subtitle}</p>
      ) : null}
    </article>
  );
}


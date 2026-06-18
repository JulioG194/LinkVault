export default function DashboardLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="space-y-2">
        <div className="h-8 w-48 rounded bg-zinc-200" />
        <div className="h-4 w-64 rounded bg-zinc-100" />
      </div>
      <div className="h-72 rounded-lg border border-zinc-200 bg-white" />
      <div className="space-y-4">
        <div className="h-6 w-32 rounded bg-zinc-200" />
        <div className="h-32 rounded-lg border border-zinc-200 bg-white" />
        <div className="h-32 rounded-lg border border-zinc-200 bg-white" />
      </div>
    </div>
  );
}

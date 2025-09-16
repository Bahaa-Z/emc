// client/src/pages/Dashboard.tsx
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useApp } from "@/context/AppContext";

export default function Dashboard() {
  const { user, t } = useApp();
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ["/api/stats"],
    queryFn: api.getStats,
  });

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">
        {t("dashboard")} – {user?.displayName || user?.name || user?.username}
      </h1>

      {isLoading && <div className="mt-4">Loading…</div>}
      {error && <div className="mt-4 text-red-600">Failed to load stats</div>}

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-4">
          <CardStat label={t("assets")} value={stats.assets} />
          <CardStat label={t("policies")} value={stats.policies} />
          <CardStat label={t("contracts")} value={stats.contracts} />
          <CardStat label={t("dataOffers")} value={stats.dataOffers} />
        </div>
      )}
    </div>
  );
}

function CardStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
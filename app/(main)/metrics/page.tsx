import { connection } from "next/server";

import { fetchMetrics } from "@/lib/progress/metrics-actions";

export const metadata = {
  title: "Metrics — Kachin Language App",
};

/**
 * How the app is actually being used.
 *
 * Read-only aggregates, no personal data — but it IS reachable by anyone who
 * knows the URL. See the README if you want it behind a check.
 */
export default async function MetricsPage() {
  // Without this the page is prerendered at build time and every number is
  // frozen at whatever the database held when it was deployed.
  await connection();

  const metrics = await fetchMetrics();

  if (!metrics) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-foreground">Metrics</h1>
        <p className="text-muted-foreground">
          No database connected, so there&apos;s nothing to measure yet. Set
          DATABASE_URL and run <code>npm run db:push</code>.
        </p>
      </div>
    );
  }

  const cards: { label: string; value: string; note: string }[] = [
    {
      label: "Lesson completion rate",
      value:
        metrics.completionRate === null ? "—" : `${metrics.completionRate}%`,
      note: `${metrics.completed} finished of ${metrics.started} started`,
    },
    {
      label: "Average lesson time",
      value:
        metrics.averageMinutes === null ? "—" : `${metrics.averageMinutes} min`,
      note: "Opening the lesson to finishing it",
    },
    {
      label: "7-day retention",
      value: metrics.retention7 === null ? "—" : `${metrics.retention7}%`,
      note: "Still active a week after their first visit",
    },
    {
      label: "30-day retention",
      value: metrics.retention30 === null ? "—" : `${metrics.retention30}%`,
      note: "Still active a month after their first visit",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-foreground">Metrics</h1>
        <p className="text-muted-foreground">
          {metrics.learners} {metrics.learners === 1 ? "learner" : "learners"} so
          far.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <div
            key={card.label}
            className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-6 depth-card"
          >
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {card.label}
            </p>
            <p className="text-3xl font-bold text-brand-text">{card.value}</p>
            <p className="text-sm text-muted-foreground">{card.note}</p>
          </div>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">
        A dash means there isn&apos;t enough data yet — retention needs learners
        whose first visit was long enough ago for the question to have an
        answer.
      </p>
    </div>
  );
}

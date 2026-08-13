"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChartTooltipCard } from "@/components/charts/chart-tooltip";
import { CATEGORICAL_PALETTE, CHART_CHROME } from "@/lib/chart-colors";
import { formatDate, formatPercent } from "@/lib/utils";
import type { Asset } from "@/lib/types";
import { cn } from "@/lib/utils";

type Period = "1J" | "3J" | "YTD";

function sliceForPeriod(asset: Asset, period: Period) {
  const history = asset.priceHistory;
  if (period === "1J") return history.slice(-13);
  if (period === "YTD") {
    const year = new Date(history[history.length - 1].date).getUTCFullYear();
    const idx = history.findIndex((p) => new Date(p.date).getUTCFullYear() === year);
    return history.slice(idx === -1 ? 0 : idx);
  }
  return history;
}

export function PerformanceChart({ assets }: { assets: Asset[] }) {
  const [period, setPeriod] = useState<Period>("3J");

  const data = useMemo(() => {
    if (assets.length === 0) return [];
    const sliced = assets.map((a) => sliceForPeriod(a, period));
    const len = Math.min(...sliced.map((s) => s.length));
    const rows: Record<string, number | string>[] = [];
    for (let i = 0; i < len; i++) {
      const row: Record<string, number | string> = { date: sliced[0][i].date };
      assets.forEach((a, idx) => {
        const series = sliced[idx];
        const start = series[series.length - len].value;
        const point = series[series.length - len + i];
        row[a.id] = Math.round((point.value / start - 1) * 10000) / 100;
      });
      rows.push(row);
    }
    return rows;
  }, [assets, period]);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
        <div>
          <CardTitle>Performance-Verlauf</CardTitle>
          <CardDescription>Normiert auf % seit Startpunkt</CardDescription>
        </div>
        <div className="flex gap-1 rounded-md bg-secondary/50 p-1">
          {(["1J", "3J", "YTD"] as Period[]).map((p) => (
            <Button
              key={p}
              size="sm"
              variant={period === p ? "default" : "ghost"}
              className={cn("h-6 px-2 text-[11px]", period !== p && "text-muted-foreground")}
              onClick={() => setPeriod(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {assets.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            Wähle Assets aus, um den Kursverlauf zu vergleichen.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={data} margin={{ top: 4, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid stroke={CHART_CHROME.gridline} vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={(d) => formatDate(d)}
                stroke={CHART_CHROME.axis}
                tick={{ fill: CHART_CHROME.mutedText, fontSize: 11 }}
                tickLine={false}
                minTickGap={40}
              />
              <YAxis
                tickFormatter={(v) => `${v > 0 ? "+" : ""}${v}%`}
                stroke={CHART_CHROME.axis}
                tick={{ fill: CHART_CHROME.mutedText, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={52}
              />
              <Tooltip
                content={({ active, label, payload }) => {
                  if (!active || !payload?.length) return null;
                  const rows = payload
                    .slice()
                    .sort((a, b) => (b.value as number) - (a.value as number))
                    .map((p) => {
                      const asset = assets.find((a) => a.id === p.dataKey);
                      return {
                        label: asset?.ticker ?? String(p.dataKey),
                        value: formatPercent(p.value as number),
                        color: p.color as string,
                      };
                    });
                  return <ChartTooltipCard title={formatDate(label)} rows={rows} />;
                }}
              />
              <Legend
                formatter={(value) => {
                  const asset = assets.find((a) => a.id === value);
                  return (
                    <span style={{ color: CHART_CHROME.secondaryText, fontSize: 12 }}>
                      {asset?.ticker ?? value}
                    </span>
                  );
                }}
              />
              {assets.map((a, i) => (
                <Line
                  key={a.id}
                  type="monotone"
                  dataKey={a.id}
                  name={a.id}
                  stroke={CATEGORICAL_PALETTE[i % CATEGORICAL_PALETTE.length]}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

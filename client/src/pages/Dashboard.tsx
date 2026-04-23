import { trpc } from "@/lib/trpc";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";

const MONTHS = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function KPICard({
  title,
  value,
  icon,
  color,
  subtitle,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-6 card-hover">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-muted-foreground text-sm font-medium">{title}</p>
          <p className={`text-2xl font-bold mt-1 ${color}`}>{formatCurrency(value)}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color === "text-primary" ? "bg-primary/15" : color === "text-destructive" ? "bg-destructive/15" : "bg-blue-500/15"}`}>
          <span className={color}>{icon}</span>
        </div>
      </div>
    </div>
  );
}

function InsightBadge({ type, message, severity }: { type: string; message: string; severity: string }) {
  const colors = {
    warning: "bg-yellow-500/10 border-yellow-500/30 text-yellow-400",
    danger: "bg-destructive/10 border-destructive/30 text-red-400",
    info: "bg-primary/10 border-primary/30 text-primary",
  };
  const icons = {
    warning: "⚠️",
    danger: "🔴",
    info: "💡",
  };
  const cls = colors[severity as keyof typeof colors] || colors.info;
  const icon = icons[severity as keyof typeof icons] || "💡";
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${cls}`}>
      <span className="text-lg flex-shrink-0">{icon}</span>
      <p className="text-sm leading-relaxed">{message}</p>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-popover border border-border rounded-xl p-3 shadow-xl">
        <p className="text-xs text-muted-foreground mb-2 font-medium">{label}</p>
        {payload.map((entry: any) => (
          <p key={entry.name} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-popover border border-border rounded-xl p-3 shadow-xl">
        <p className="text-sm font-medium text-foreground">{payload[0].name}</p>
        <p className="text-sm text-primary">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const kpisQuery = trpc.dashboard.kpis.useQuery({ month, year });
  const evolutionQuery = trpc.dashboard.evolution.useQuery({ year });
  const distributionQuery = trpc.dashboard.categoryDistribution.useQuery({ month, year });
  const insightsQuery = trpc.dashboard.insights.useQuery({ month, year });
  const comparisonQuery = trpc.dashboard.monthComparison.useQuery({ month, year });

  const kpis = kpisQuery.data ?? { income: 0, expense: 0, profit: 0 };
  const evolution = evolutionQuery.data ?? [];
  const distribution = distributionQuery.data ?? [];
  const insights = insightsQuery.data ?? [];
  const comparison = comparisonQuery.data ?? { current: { income: 0, expense: 0, profit: 0 }, previous: { income: 0, expense: 0, profit: 0 } };

  const calcChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const years = useMemo(() => {
    const y = [];
    for (let i = now.getFullYear() - 2; i <= now.getFullYear() + 1; i++) y.push(i);
    return y;
  }, []);

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
              <p className="text-muted-foreground text-sm mt-0.5">Visão geral das suas finanças</p>
            </div>
            {/* Filters */}
            <div className="flex items-center gap-2">
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="bg-card border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {MONTHS.map((m, i) => (
                  <option key={i} value={i + 1}>{m}</option>
                ))}
              </select>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="bg-card border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Month Comparison */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="text-lg font-bold text-foreground mb-4">Comparativo com Mês Anterior</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Receita</p>
                <div className="flex items-end gap-2">
                  <span className="text-xl font-bold text-primary">{formatCurrency(comparison.current.income)}</span>
                  <span className={`text-sm font-semibold ${calcChange(comparison.current.income, comparison.previous.income) >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {calcChange(comparison.current.income, comparison.previous.income) >= 0 ? "↑" : "↓"} {Math.abs(calcChange(comparison.current.income, comparison.previous.income)).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Despesa</p>
                <div className="flex items-end gap-2">
                  <span className="text-xl font-bold text-destructive">{formatCurrency(comparison.current.expense)}</span>
                  <span className={`text-sm font-semibold ${calcChange(comparison.current.expense, comparison.previous.expense) <= 0 ? "text-green-500" : "text-red-500"}`}>
                    {calcChange(comparison.current.expense, comparison.previous.expense) <= 0 ? "↓" : "↑"} {Math.abs(calcChange(comparison.current.expense, comparison.previous.expense)).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Lucro</p>
                <div className="flex items-end gap-2">
                  <span className="text-xl font-bold text-blue-500">{formatCurrency(comparison.current.profit)}</span>
                  <span className={`text-sm font-semibold ${calcChange(comparison.current.profit, comparison.previous.profit) >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {calcChange(comparison.current.profit, comparison.previous.profit) >= 0 ? "↑" : "↓"} {Math.abs(calcChange(comparison.current.profit, comparison.previous.profit)).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KPICard
              title="Receita Total"
              value={kpis.income}
              color="text-primary"
              subtitle={`${MONTHS[month - 1]} ${year}`}
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                </svg>
              }
            />
            <KPICard
              title="Despesas Totais"
              value={kpis.expense}
              color="text-destructive"
              subtitle={`${MONTHS[month - 1]} ${year}`}
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                </svg>
              }
            />
            <KPICard
              title="Lucro Líquido"
              value={kpis.profit}
              color={kpis.profit >= 0 ? "text-blue-400" : "text-destructive"}
              subtitle={`${MONTHS[month - 1]} ${year}`}
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Line Chart */}
            <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6">
              <h2 className="text-base font-semibold text-foreground mb-1">Evolução Financeira</h2>
              <p className="text-xs text-muted-foreground mb-4">Receitas, despesas e lucro ao longo de {year}</p>
              {evolutionQuery.isLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={evolution} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <defs>
                      <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00C853" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#00C853" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0 0)" />
                    <XAxis dataKey="month" tick={{ fill: "oklch(0.55 0 0)", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "oklch(0.55 0 0)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${(v/1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: "12px", color: "oklch(0.55 0 0)" }} />
                    <Area type="monotone" dataKey="income" name="Receita" stroke="#00C853" strokeWidth={2} fill="url(#incomeGrad)" dot={false} activeDot={{ r: 4 }} isAnimationActive />
                    <Area type="monotone" dataKey="expense" name="Despesa" stroke="#ef4444" strokeWidth={2} fill="url(#expenseGrad)" dot={false} activeDot={{ r: 4 }} isAnimationActive />
                    <Area type="monotone" dataKey="profit" name="Lucro" stroke="#60a5fa" strokeWidth={2} fill="url(#profitGrad)" dot={false} activeDot={{ r: 4 }} isAnimationActive />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Pie Chart */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-base font-semibold text-foreground mb-1">Gastos por Categoria</h2>
              <p className="text-xs text-muted-foreground mb-4">{MONTHS[month - 1]} {year}</p>
              {distributionQuery.isLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : distribution.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-center">
                  <svg className="w-12 h-12 text-muted-foreground/30 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                  </svg>
                  <p className="text-muted-foreground text-sm">Nenhuma despesa neste período</p>
                </div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={distribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                        isAnimationActive
                        animationBegin={0}
                        animationDuration={800}
                      >
                        {distribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-2 space-y-1.5">
                    {distribution.slice(0, 5).map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="text-muted-foreground truncate max-w-[100px]">{item.name}</span>
                        </div>
                        <span className="text-foreground font-medium">{formatCurrency(item.value)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Insights */}
          {insights.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <h2 className="text-base font-semibold text-foreground">Insights Automáticos</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {insights.map((insight, i) => (
                  <InsightBadge key={i} {...insight} />
                ))}
              </div>
            </div>
          )}
        </div>
      </AppLayout>
    </ProtectedRoute>
  );
}

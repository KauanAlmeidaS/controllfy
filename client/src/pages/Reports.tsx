import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

const MONTHS = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const MONTHS_SHORT = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

function formatCurrency(value: number | string) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(value));
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("pt-BR");
}

export default function Reports() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const summaryQuery = trpc.reports.monthlySummary.useQuery({ month, year });
  const years = Array.from({ length: 4 }, (_, i) => now.getFullYear() - 2 + i);

  const data = summaryQuery.data;
  const kpis = data?.kpis ?? { income: 0, expense: 0, profit: 0 };
  const transactions = data?.transactions ?? [];
  const incomes = transactions.filter((t) => t.type === "income");
  const expenses = transactions.filter((t) => t.type === "expense");

  // CSV Export
  const exportCSV = () => {
    if (!data || transactions.length === 0) {
      toast.error("Nenhum dado para exportar.");
      return;
    }

    const header = ["Data", "Tipo", "Descrição", "Categoria", "Tipo Despesa", "Valor (R$)"];
    const rows = transactions.map((t) => [
      formatDate(t.date),
      t.type === "income" ? "Receita" : "Despesa",
      t.description || "",
      t.categoryName || "",
      t.expenseType === "fixed" ? "Fixa" : t.expenseType === "variable" ? "Variável" : "",
      Number(t.amount).toFixed(2).replace(".", ","),
    ]);

    const summaryRows = [
      [],
      ["RESUMO DO MÊS"],
      ["Receita Total", "", "", "", "", Number(kpis.income).toFixed(2).replace(".", ",")],
      ["Despesas Totais", "", "", "", "", Number(kpis.expense).toFixed(2).replace(".", ",")],
      ["Lucro Líquido", "", "", "", "", Number(kpis.profit).toFixed(2).replace(".", ",")],
    ];

    const csvContent = [header, ...rows, ...summaryRows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"))
      .join("\n");

    const bom = "\uFEFF";
    const blob = new Blob([bom + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `controllfy_${MONTHS_SHORT[month - 1]}_${year}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exportado com sucesso!");
  };

  // PDF Export
  const exportPDF = () => {
    if (!data || transactions.length === 0) {
      toast.error("Nenhum dado para exportar.");
      return;
    }

    const monthName = MONTHS[month - 1];

    const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório ${monthName} ${year} — Controllfy</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, sans-serif; color: #1a1a1a; background: #fff; padding: 40px; }
  .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; padding-bottom: 20px; border-bottom: 2px solid #00C853; }
  .brand { font-size: 24px; font-weight: 800; color: #00C853; }
  .brand span { color: #1a1a1a; font-size: 12px; display: block; font-weight: 400; }
  .period { text-align: right; color: #666; font-size: 14px; }
  .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px; }
  .kpi { padding: 20px; border-radius: 12px; border: 1px solid #e5e5e5; }
  .kpi-label { font-size: 12px; color: #666; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
  .kpi-value { font-size: 22px; font-weight: 700; }
  .kpi-income .kpi-value { color: #00C853; }
  .kpi-expense .kpi-value { color: #ef4444; }
  .kpi-profit .kpi-value { color: ${kpis.profit >= 0 ? "#3b82f6" : "#ef4444"}; }
  h2 { font-size: 16px; font-weight: 700; margin-bottom: 12px; color: #1a1a1a; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 28px; font-size: 13px; }
  th { background: #f5f5f5; padding: 10px 12px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #666; }
  td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; }
  .income { color: #00C853; font-weight: 600; }
  .expense { color: #ef4444; font-weight: 600; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  .badge-fixed { background: #dbeafe; color: #2563eb; }
  .badge-variable { background: #ffedd5; color: #ea580c; }
  .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e5e5; text-align: center; font-size: 12px; color: #999; }
</style>
</head>
<body>
<div class="header">
  <div class="brand">Controllfy<span>CONTROLE FINANCEIRO INTELIGENTE</span></div>
  <div class="period">
    <strong>Relatório Mensal</strong><br>
    ${monthName} de ${year}
  </div>
</div>

<div class="kpis">
  <div class="kpi kpi-income">
    <div class="kpi-label">Receita Total</div>
    <div class="kpi-value">${formatCurrency(kpis.income)}</div>
  </div>
  <div class="kpi kpi-expense">
    <div class="kpi-label">Despesas Totais</div>
    <div class="kpi-value">${formatCurrency(kpis.expense)}</div>
  </div>
  <div class="kpi kpi-profit">
    <div class="kpi-label">Lucro Líquido</div>
    <div class="kpi-value">${formatCurrency(kpis.profit)}</div>
  </div>
</div>

${incomes.length > 0 ? `
<h2>Receitas (${incomes.length})</h2>
<table>
  <thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th style="text-align:right">Valor</th></tr></thead>
  <tbody>
    ${incomes.map((t) => `
    <tr>
      <td>${formatDate(t.date)}</td>
      <td>${t.description || "—"}</td>
      <td>${t.categoryName || "—"}</td>
      <td style="text-align:right" class="income">${formatCurrency(t.amount)}</td>
    </tr>`).join("")}
  </tbody>
</table>` : ""}

${expenses.length > 0 ? `
<h2>Despesas (${expenses.length})</h2>
<table>
  <thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Tipo</th><th style="text-align:right">Valor</th></tr></thead>
  <tbody>
    ${expenses.map((t) => `
    <tr>
      <td>${formatDate(t.date)}</td>
      <td>${t.description || "—"}</td>
      <td>${t.categoryName || "—"}</td>
      <td><span class="badge ${t.expenseType === "fixed" ? "badge-fixed" : "badge-variable"}">${t.expenseType === "fixed" ? "Fixa" : "Variável"}</span></td>
      <td style="text-align:right" class="expense">${formatCurrency(t.amount)}</td>
    </tr>`).join("")}
  </tbody>
</table>` : ""}

<div class="footer">
  Gerado em ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR")} — Controllfy © ${new Date().getFullYear()}
</div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank");
    if (win) {
      win.onload = () => {
        win.print();
        URL.revokeObjectURL(url);
      };
    }
    toast.success("PDF aberto para impressão!");
  };

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Relatórios</h1>
              <p className="text-muted-foreground text-sm mt-0.5">Resumo mensal e exportação de dados</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="bg-card border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="bg-card border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>

          {/* Export Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={exportCSV}
              disabled={summaryQuery.isLoading}
              className="flex items-center gap-3 p-5 bg-card border border-border rounded-2xl hover:border-primary/50 transition group card-hover"
            >
              <div className="w-12 h-12 bg-primary/15 rounded-xl flex items-center justify-center group-hover:bg-primary/25 transition">
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-semibold text-foreground">Exportar CSV</p>
                <p className="text-xs text-muted-foreground mt-0.5">Planilha compatível com Excel</p>
              </div>
              <svg className="w-4 h-4 text-muted-foreground ml-auto group-hover:text-primary transition" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </button>

            <button
              onClick={exportPDF}
              disabled={summaryQuery.isLoading}
              className="flex items-center gap-3 p-5 bg-card border border-border rounded-2xl hover:border-primary/50 transition group card-hover"
            >
              <div className="w-12 h-12 bg-red-500/15 rounded-xl flex items-center justify-center group-hover:bg-red-500/25 transition">
                <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-semibold text-foreground">Exportar PDF</p>
                <p className="text-xs text-muted-foreground mt-0.5">Relatório formatado para impressão</p>
              </div>
              <svg className="w-4 h-4 text-muted-foreground ml-auto group-hover:text-primary transition" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </button>
          </div>

          {/* KPI Summary */}
          {summaryQuery.isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-card border border-border rounded-2xl p-5">
                  <p className="text-sm text-muted-foreground">Receita Total</p>
                  <p className="text-2xl font-bold text-primary mt-1">{formatCurrency(kpis.income)}</p>
                  <p className="text-xs text-muted-foreground mt-1">{incomes.length} transações</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-5">
                  <p className="text-sm text-muted-foreground">Despesas Totais</p>
                  <p className="text-2xl font-bold text-destructive mt-1">{formatCurrency(kpis.expense)}</p>
                  <p className="text-xs text-muted-foreground mt-1">{expenses.length} transações</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-5">
                  <p className="text-sm text-muted-foreground">Lucro Líquido</p>
                  <p className={`text-2xl font-bold mt-1 ${kpis.profit >= 0 ? "text-blue-400" : "text-destructive"}`}>
                    {formatCurrency(kpis.profit)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {kpis.income > 0 ? `Margem: ${((kpis.profit / kpis.income) * 100).toFixed(1)}%` : "—"}
                  </p>
                </div>
              </div>

              {/* Transactions Table */}
              {transactions.length > 0 && (
                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-border">
                    <h2 className="text-base font-semibold text-foreground">
                      Todas as Transações — {MONTHS[month - 1]} {year}
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Data</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tipo</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Descrição</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Categoria</th>
                          <th className="text-right px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Valor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {transactions.map((t) => (
                          <tr key={t.id} className="hover:bg-muted/20 transition">
                            <td className="px-6 py-3 text-sm text-muted-foreground whitespace-nowrap">{formatDate(t.date)}</td>
                            <td className="px-6 py-3">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${
                                t.type === "income"
                                  ? "bg-primary/10 text-primary"
                                  : "bg-destructive/10 text-destructive"
                              }`}>
                                {t.type === "income" ? "↑ Receita" : "↓ Despesa"}
                              </span>
                            </td>
                            <td className="px-6 py-3 text-sm text-foreground">{t.description || "—"}</td>
                            <td className="px-6 py-3 text-sm text-muted-foreground">{t.categoryName || "—"}</td>
                            <td className={`px-6 py-3 text-right text-sm font-semibold whitespace-nowrap ${
                              t.type === "income" ? "text-primary" : "text-destructive"
                            }`}>
                              {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {transactions.length === 0 && (
                <div className="bg-card border border-border rounded-2xl flex flex-col items-center justify-center py-16 text-center">
                  <svg className="w-14 h-14 text-muted-foreground/30 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-muted-foreground font-medium">Nenhuma transação neste período</p>
                  <p className="text-muted-foreground/60 text-sm mt-1">Adicione receitas e despesas para gerar relatórios</p>
                </div>
              )}
            </>
          )}
        </div>
      </AppLayout>
    </ProtectedRoute>
  );
}

import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

const MONTHS = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

function formatCurrency(value: number | string) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(value));
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("pt-BR");
}

export default function Expenses() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [formCategoryId, setFormCategoryId] = useState<string>("");
  const [description, setDescription] = useState("");
  const [expenseType, setExpenseType] = useState<"fixed" | "variable">("variable");

  const utils = trpc.useUtils();
  const categoriesQuery = trpc.categories.list.useQuery();
  const transactionsQuery = trpc.transactions.list.useQuery({ type: "expense", month, year, categoryId });

  const createMutation = trpc.transactions.createExpense.useMutation({
    onSuccess: () => {
      utils.transactions.list.invalidate();
      utils.dashboard.kpis.invalidate();
      utils.dashboard.evolution.invalidate();
      utils.dashboard.categoryDistribution.invalidate();
      utils.dashboard.insights.invalidate();
      toast.success("Despesa cadastrada com sucesso!");
      setShowModal(false);
      resetForm();
    },
    onError: (err) => toast.error(err.message || "Erro ao cadastrar despesa."),
  });

  const deleteMutation = trpc.transactions.delete.useMutation({
    onSuccess: () => {
      utils.transactions.list.invalidate();
      utils.dashboard.kpis.invalidate();
      utils.dashboard.evolution.invalidate();
      utils.dashboard.categoryDistribution.invalidate();
      utils.dashboard.insights.invalidate();
      toast.success("Despesa removida.");
    },
    onError: () => toast.error("Erro ao remover despesa."),
  });

  const resetForm = () => {
    setAmount("");
    setDate(new Date().toISOString().split("T")[0]);
    setFormCategoryId("");
    setDescription("");
    setExpenseType("variable");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(amount.replace(",", "."));
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error("Informe um valor válido.");
      return;
    }
    createMutation.mutate({
      amount: amountNum,
      date: new Date(date + "T12:00:00").getTime(),
      categoryId: formCategoryId ? Number(formCategoryId) : undefined,
      description: description || undefined,
      expenseType,
    });
  };

  const transactions = transactionsQuery.data ?? [];
  const total = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
  const fixed = transactions.filter((t) => t.expenseType === "fixed").reduce((s, t) => s + Number(t.amount), 0);
  const variable = transactions.filter((t) => t.expenseType === "variable").reduce((s, t) => s + Number(t.amount), 0);
  const years = Array.from({ length: 4 }, (_, i) => now.getFullYear() - 2 + i);

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Saídas</h1>
              <p className="text-muted-foreground text-sm mt-0.5">Gerencie suas despesas</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-destructive text-destructive-foreground font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nova Despesa
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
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
            <select
              value={categoryId ?? ""}
              onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : undefined)}
              className="bg-card border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Todas as categorias</option>
              {(categoriesQuery.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-card border border-border rounded-2xl p-5">
              <p className="text-sm text-muted-foreground">Total despesas</p>
              <p className="text-2xl font-bold text-destructive mt-0.5">{formatCurrency(total)}</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5">
              <p className="text-sm text-muted-foreground">Despesas fixas</p>
              <p className="text-2xl font-bold text-foreground mt-0.5">{formatCurrency(fixed)}</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5">
              <p className="text-sm text-muted-foreground">Despesas variáveis</p>
              <p className="text-2xl font-bold text-foreground mt-0.5">{formatCurrency(variable)}</p>
            </div>
          </div>

          {/* Table */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            {transactionsQuery.isLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : transactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-4">
                <svg className="w-14 h-14 text-muted-foreground/30 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                </svg>
                <p className="text-muted-foreground font-medium">Nenhuma despesa encontrada</p>
                <p className="text-muted-foreground/60 text-sm mt-1">Adicione sua primeira despesa clicando em "Nova Despesa"</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Data</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Descrição</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Categoria</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tipo</th>
                      <th className="text-right px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Valor</th>
                      <th className="px-6 py-4" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {transactions.map((t) => (
                      <tr key={t.id} className="hover:bg-muted/30 transition">
                        <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">{formatDate(t.date)}</td>
                        <td className="px-6 py-4 text-sm text-foreground">{t.description || "—"}</td>
                        <td className="px-6 py-4">
                          {t.categoryName ? (
                            <span
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
                              style={{ backgroundColor: `${t.categoryColor}20`, color: t.categoryColor }}
                            >
                              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: t.categoryColor }} />
                              {t.categoryName}
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-sm">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${
                            t.expenseType === "fixed"
                              ? "bg-blue-500/10 text-blue-400"
                              : "bg-orange-500/10 text-orange-400"
                          }`}>
                            {t.expenseType === "fixed" ? "Fixa" : "Variável"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-sm font-semibold text-destructive whitespace-nowrap">
                          {formatCurrency(t.amount)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => deleteMutation.mutate({ id: t.id })}
                            className="text-muted-foreground hover:text-destructive transition p-1 rounded-lg hover:bg-destructive/10"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-foreground">Nova Despesa</h2>
                <button onClick={() => { setShowModal(false); resetForm(); }} className="text-muted-foreground hover:text-foreground transition">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Valor (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0,00"
                    required
                    className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Tipo *</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setExpenseType("fixed")}
                      className={`py-3 rounded-xl text-sm font-medium border transition ${
                        expenseType === "fixed"
                          ? "bg-blue-500/20 border-blue-500/50 text-blue-400"
                          : "bg-input border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      Fixa
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpenseType("variable")}
                      className={`py-3 rounded-xl text-sm font-medium border transition ${
                        expenseType === "variable"
                          ? "bg-orange-500/20 border-orange-500/50 text-orange-400"
                          : "bg-input border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      Variável
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Data *</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Categoria</label>
                  <select
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
                  >
                    <option value="">Selecionar categoria</option>
                    {(categoriesQuery.data ?? []).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Descrição</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Descrição opcional"
                    className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setShowModal(false); resetForm(); }}
                    className="flex-1 bg-secondary text-secondary-foreground font-medium py-3 rounded-xl hover:opacity-80 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="flex-1 bg-destructive text-destructive-foreground font-semibold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-50"
                  >
                    {createMutation.isPending ? "Salvando..." : "Salvar"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AppLayout>
    </ProtectedRoute>
  );
}

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ArrowRight, Plus, TrendingUp, PieChart, Download, Filter } from "lucide-react";

export default function HowToUse() {
  const [, setLocation] = useLocation();

  const steps = [
    {
      icon: Plus,
      title: "1. Cadastre suas Receitas",
      description: "Clique em 'Entradas' e adicione todas as suas fontes de renda. Defina o valor, data, categoria e uma descrição.",
      tips: ["Use categorias como 'Salário', 'Freelance', 'Investimentos'", "Você pode editar ou deletar entradas a qualquer momento"],
    },
    {
      icon: TrendingUp,
      title: "2. Registre suas Despesas",
      description: "Vá para 'Saídas' e registre todos os seus gastos. Indique se é fixa (aluguel, internet) ou variável (alimentação, lazer).",
      tips: ["Categorize corretamente para melhor análise", "Despesas fixas ajudam a entender seus custos obrigatórios"],
    },
    {
      icon: Filter,
      title: "3. Use os Filtros",
      description: "Filtre suas transações por mês, ano ou categoria para analisar padrões de gastos específicos.",
      tips: ["Veja quanto você gasta em cada categoria", "Compare meses diferentes para acompanhar tendências"],
    },
    {
      icon: PieChart,
      title: "4. Analise o Dashboard",
      description: "Visualize seus KPIs (Receita, Despesas, Lucro) e gráficos animados que mostram sua evolução financeira.",
      tips: ["Os gráficos atualizam em tempo real", "Veja insights automáticos sobre aumentos de gastos"],
    },
    {
      icon: Download,
      title: "5. Exporte Relatórios",
      description: "Gere relatórios em PDF ou CSV para compartilhar com seu contador ou analisar em detalhes.",
      tips: ["Relatórios incluem tabelas completas de transações", "Útil para planejamento fiscal"],
    },
  ];

  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-12 text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">Como Usar o Controllfy</h1>
            <p className="text-lg text-muted-foreground">
              Siga este guia passo a passo para dominar seu controle financeiro
            </p>
          </div>

          {/* Steps */}
          <div className="space-y-8 mb-12">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="flex gap-6 animate-fade-in" style={{ animationDelay: `${idx * 100}ms` }}>
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center w-14 h-14 rounded-lg bg-primary/20 text-primary">
                      <Icon className="w-7 h-7" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-foreground mb-2">{step.title}</h2>
                    <p className="text-foreground/80 mb-4">{step.description}</p>

                    {/* Tips */}
                    <div className="bg-card/50 border border-border rounded-lg p-4">
                      <p className="text-sm font-semibold text-primary mb-2">💡 Dicas:</p>
                      <ul className="space-y-1">
                        {step.tips.map((tip, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex gap-2">
                            <span className="text-primary">•</span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Tips */}
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/30 p-8 mb-12">
            <h3 className="text-xl font-bold text-foreground mb-4">⚡ Dicas Rápidas</h3>
            <ul className="space-y-3 text-foreground/80">
              <li className="flex gap-3">
                <ArrowRight className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span>Atualize suas transações regularmente para manter os dados precisos</span>
              </li>
              <li className="flex gap-3">
                <ArrowRight className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span>Crie categorias personalizadas para melhor organização</span>
              </li>
              <li className="flex gap-3">
                <ArrowRight className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span>Use o modo claro/escuro conforme sua preferência</span>
              </li>
              <li className="flex gap-3">
                <ArrowRight className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span>Exporte relatórios mensais para acompanhamento fiscal</span>
              </li>
            </ul>
          </Card>

          {/* CTA */}
          <div className="text-center">
            <Button
              size="lg"
              onClick={() => setLocation("/dashboard")}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Ir para o Dashboard
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

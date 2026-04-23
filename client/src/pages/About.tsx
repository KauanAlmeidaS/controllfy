import AppLayout from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, MessageCircle, Instagram, Code2, Zap, BarChart3 } from "lucide-react";

export default function About() {
  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-12 text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">Sobre o Controllfy</h1>
            <p className="text-lg text-muted-foreground">
              Controle Financeiro Inteligente para pequenos negócios e autônomos
            </p>
          </div>

          {/* Mission */}
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/30 p-8 mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-4">🎯 Nossa Missão</h2>
            <p className="text-foreground/80 leading-relaxed mb-4">
              O Controllfy foi criado para resolver um problema simples mas crítico: <strong>pequenos empresários não sabem exatamente quanto lucram</strong>.
            </p>
            <p className="text-foreground/80 leading-relaxed">
              Muitos usam planilhas desorganizadas, misturam dinheiro pessoal com empresa, e perdem oportunidades de crescimento por falta de visibilidade financeira. O Controllfy muda isso com uma interface intuitiva, gráficos animados e insights automáticos.
            </p>
          </Card>

          {/* Problems Solved */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-6">🔥 Dores que Resolvemos</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                { icon: BarChart3, title: "Falta de Visibilidade", desc: "Não saber exatamente quanto você lucra" },
                { icon: Zap, title: "Desorganização", desc: "Transações espalhadas em planilhas e anotações" },
                { icon: Code2, title: "Complexidade", desc: "Sistemas financeiros muito complicados" },
                { icon: Mail, title: "Falta de Insights", desc: "Não identificar padrões de gastos" },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Card key={idx} className="bg-card/50 border-border p-6 hover:border-primary/50 transition-colors">
                    <div className="flex gap-4">
                      <Icon className="w-8 h-8 text-primary flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Features */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-6">✨ Funcionalidades Principais</h2>
            <ul className="space-y-3 text-foreground/80">
              {[
                "Dashboard com KPIs em tempo real (Receita, Despesas, Lucro)",
                "Gráficos animados mostrando evolução financeira",
                "Gestão de entradas e saídas com filtros avançados",
                "Categorias padrão e personalizadas",
                "Insights automáticos sobre padrões de gastos",
                "Exportação de relatórios em PDF e CSV",
                "Tema claro e escuro",
                "Autenticação segura com recuperação de senha por e-mail",
              ].map((feature, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="text-primary font-bold">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Specifications */}
          <Card className="bg-card border-border p-8 mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-6">⚙️ Especificações Técnicas</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-primary mb-4">Frontend</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• React 19 com TypeScript</li>
                  <li>• Tailwind CSS 4 (Dark Mode)</li>
                  <li>• Recharts para gráficos animados</li>
                  <li>• tRPC para comunicação com API</li>
                  <li>• Shadcn/UI para componentes</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-primary mb-4">Backend</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Node.js com Express</li>
                  <li>• tRPC para API type-safe</li>
                  <li>• MySQL com Drizzle ORM</li>
                  <li>• JWT para autenticação</li>
                  <li>• Resend para e-mails</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Developer Contact */}
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/30 p-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">👋 Entre em Contato</h2>
            <p className="text-foreground/80 mb-8">
              Tem dúvidas, sugestões ou quer conversar sobre o Controllfy? Fale comigo!
            </p>

            <div className="grid md:grid-cols-3 gap-6">
              <a
                href="mailto:kauanalmeida.contato@gmail.com"
                className="flex items-center gap-3 p-4 rounded-lg bg-card/50 border border-border hover:border-primary/50 transition-colors group"
              >
                <Mail className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                <div>
                  <p className="font-semibold text-foreground text-sm">Email</p>
                  <p className="text-xs text-muted-foreground">kauanalmeida.contato@gmail.com</p>
                </div>
              </a>

              <a
                href="https://wa.me/5531971786293"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-lg bg-card/50 border border-border hover:border-primary/50 transition-colors group"
              >
                <MessageCircle className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                <div>
                  <p className="font-semibold text-foreground text-sm">WhatsApp</p>
                  <p className="text-xs text-muted-foreground">(31) 97178-6293</p>
                </div>
              </a>

              <a
                href="https://instagram.com/kauanvas"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-lg bg-card/50 border border-border hover:border-primary/50 transition-colors group"
              >
                <Instagram className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                <div>
                  <p className="font-semibold text-foreground text-sm">Instagram</p>
                  <p className="text-xs text-muted-foreground">@kauanvas</p>
                </div>
              </a>
            </div>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

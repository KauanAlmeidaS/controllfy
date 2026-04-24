# Controllfy — TODO

## Schema & Backend
- [x] Schema do banco: users, categories, transactions (income/expense), password_reset_tokens
- [x] Migração e aplicação do SQL
- [x] Auth backend: cadastro (email/senha), login, logout, recuperação de senha via JWT
- [x] Router de categorias: listar, criar, deletar (padrão + personalizadas)
- [x] Router de transações: criar receita, criar despesa, listar, filtrar, deletar
- [x] Router de dashboard: KPIs (receita, despesa, lucro), evolução mensal, distribuição por categoria
- [x] Router de insights: aumento de gastos >20%, queda de lucro, maior despesa
- [x] Router de relatórios: exportação PDF e CSV

## Frontend — Autenticação
- [x] Tela de login com logo Controllfy
- [x] Tela de cadastro (nome, email, senha)
- [x] Tela de recuperação de senha (solicitar reset, redefinir senha)
- [x] Proteção de rotas autenticadas

## Frontend — Layout
- [x] Sidebar dark mode com logo, navegação e avatar do usuário
- [x] Layout responsivo para mobile (sidebar colapsável)
- [x] Tema dark mode com paleta PicPay (#00C853, #0A0A0A)

## Frontend — Dashboard
- [x] Cards KPI: Receita total, Despesas totais, Lucro líquido
- [x] Gráfico de linha animado (evolução financeira mensal)
- [x] Gráfico de pizza animado (distribuição por categoria)
- [x] Seção de insights automáticos

## Frontend — Entradas
- [x] Listagem de receitas com filtros (mês, ano, categoria)
- [x] Modal/formulário de cadastro de receita (valor, data, categoria, descrição)
- [x] Deletar receita

## Frontend — Saídas
- [x] Listagem de despesas com filtros (mês, ano, categoria)
- [x] Modal/formulário de cadastro de despesa (valor, tipo fixa/variável, categoria, descrição)
- [x] Deletar despesa

## Frontend — Categorias
- [x] Listagem de categorias (padrão + personalizadas)
- [x] Criar categoria personalizada
- [x] Deletar categoria personalizada

## Frontend — Relatórios
- [x] Resumo mensal com tabela de transações
- [x] Exportação em CSV
- [x] Exportação em PDF

## Qualidade
- [x] Testes vitest para routers principais (9 testes passando)
- [x] Checkpoint final


## Melhorias v1.1
- [x] Edição de entradas e saídas (update transaction)
- [x] Aumentar tamanho da logo em todos os lugares
- [x] Adicionar mais animações ao site (transições, fade-in, etc)
- [x] Seção "Como usar?" no nav com guia didático
- [x] Seção "Sobre o app" com descrição, objetivo, especificações e contatos do dev
- [x] Exportação PDF detalhada de relatórios (com tabelas, gráficos)
- [x] Toggle de tema claro/escuro no nav
- [x] Integração Resend para recuperação de senha por e-mail


## Correções e Melhorias v1.2
- [x] Configurar Resend corretamente (domínio verificado, testar envio)
- [x] Mover "Esqueci minha senha" para baixo do campo de senha no login
- [x] Adicionar botão de tema claro/escuro visível no nav (acima de Dashboard)
- [x] Adicionar alertas de senha incorreta na autenticação
- [x] Criar comparativo de desempenho entre meses no dashboard

## Remoções v1.3
- [x] Remover link "Esqueci minha senha" da página de login
- [x] Remover botão de tema claro/escuro do nav
- [x] Remover toda a lógica de alternância de tema


## Validações de Cadastro v1.4
- [x] Validação de força de senha (mín 8 chars, maiúsculas, minúsculas, números, símbolos)
- [x] Confirmação de senha no cadastro
- [x] Validação de e-mail (formato correto, não duplicado)
- [x] Mensagens de erro claras e em tempo real
- [x] Indicador visual de força de senha

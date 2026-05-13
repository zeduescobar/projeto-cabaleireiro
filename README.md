# Studio Bella Pri — Sistema de Gerenciamento de Salão

Sistema web completo para gerenciamento de salão de beleza, desenvolvido com Next.js 14, TypeScript, Tailwind CSS e Supabase.

---

## Tecnologias

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (PostgreSQL)
- **bcryptjs** (hash de senhas)

---

## Pré-requisitos

- Node.js 18 ou superior
- Conta no [Supabase](https://supabase.com) com projeto criado

---

## Instalação local

### 1. Clone o repositório

```bash
git clone https://github.com/zeduescobar/projeto-cabaleireiro.git
cd projeto-cabaleireiro
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key_aqui
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key_aqui
ADMIN_PASSWORD=sua_senha_admin_aqui
```

> As chaves do Supabase ficam em: **Project Settings → API**

### 4. Configure o banco de dados

Execute os SQLs na ordem no **SQL Editor** do Supabase:

1. `supabase/schema.sql` — cria as tabelas principais
2. `supabase/migration_v2.sql` — adiciona profissionais, serviços dinâmicos e configurações
3. `supabase/migration_v3.sql` — adiciona duração de serviço nos agendamentos
4. `supabase/rls_policies.sql` — configura as políticas de segurança (RLS)

### 5. Rode em desenvolvimento

```bash
npm run dev
```

Acesse em: [http://localhost:3000](http://localhost:3000)

---

## Estrutura do Projeto

```
projeto-cabaleireiro/
├── app/
│   ├── page.tsx               # Tela inicial (login/cadastro)
│   ├── register/              # Cadastro de cliente
│   ├── services/              # Escolha de serviço
│   ├── professional/          # Escolha de profissional
│   ├── payment/               # Forma de pagamento
│   ├── schedule/              # Escolha de data e hora
│   ├── confirmation/          # Confirmação do agendamento
│   ├── history/               # Histórico de agendamentos
│   ├── profile/               # Perfil do cliente
│   ├── forgot-password/       # Recuperação de senha
│   └── admin/
│       ├── page.tsx           # Login do admin
│       ├── dashboard/         # Agenda e filtros
│       ├── clients/           # Lista de clientes
│       ├── professionals/     # Gerenciar profissionais
│       ├── services/          # Gerenciar serviços
│       ├── financial/         # Relatório financeiro
│       └── settings/          # Configurações do salão
├── components/                # Componentes reutilizáveis
├── lib/                       # Utilitários, tipos e Supabase
├── supabase/                  # Scripts SQL
└── public/                    # Assets estáticos
```

---

## Como usar

### Área do Cliente

1. Acesse a URL do sistema
2. Clique em **Primeira vez** para criar conta, ou **Já tenho cadastro** para entrar
3. Após login, selecione o serviço, profissional preferida, forma de pagamento e horário
4. O agendamento é confirmado e fica disponível em **Meus Agendamentos**
5. É possível cancelar agendamentos futuros pelo histórico

### Área Administrativa

1. Na tela inicial, clique em **Acesso profissional** (rodapé)
2. Digite a senha administrativa (configurada em `ADMIN_PASSWORD`)
3. Navegue pelas abas:
   - **Agenda** — visualize e gerencie todos os agendamentos (filtros: Hoje, Semana, Mês, Buscar)
   - **Profissionais** — cadastre e edite profissionais e suas comissões
   - **Serviços** — cadastre e edite serviços com ícone, preço e duração
   - **Clientes** — busque clientes e veja o histórico de cada um
   - **Financeiro** — relatório de receita por período, serviço, pagamento e comissão
   - **Ajustes** — configure nome do salão, contato, horários e bloqueios

---

## Deploy na Vercel

### 1. Faça push para o GitHub

```bash
git push origin main
```

### 2. Importe o projeto na Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login com a conta do GitHub
2. Clique em **Add New Project**
3. Selecione o repositório `projeto-cabaleireiro`
4. Clique em **Deploy**

### 3. Configure as variáveis de ambiente na Vercel

Em **Project Settings → Environment Variables**, adicione:

| Variável | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do seu projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anon do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave service_role do Supabase |
| `ADMIN_PASSWORD` | Senha para acesso ao painel admin |

> **Importante:** nunca exponha a `service_role_key` no frontend. Ela é usada apenas no servidor (API Routes).

### 4. Redeploy

Após configurar as variáveis, clique em **Redeploy** para aplicar.

---

## Banco de Dados — Tabelas

| Tabela | Descrição |
|---|---|
| `clients` | Clientes cadastrados |
| `appointments` | Agendamentos |
| `professionals` | Profissionais do salão |
| `services` | Serviços oferecidos |
| `blocked_dates` | Datas bloqueadas (folgas, feriados) |
| `blocked_times` | Horários bloqueados recorrentes |
| `settings` | Configurações do salão |

---

## Segurança

- Senhas armazenadas com **bcrypt** (hash irreversível)
- **Row Level Security (RLS)** ativo no Supabase
- Operações administrativas protegidas por **service_role_key** exclusivamente no servidor
- Rotas do painel admin verificadas por cookie de sessão a cada requisição

---

## Desenvolvido por

Trabalho de Engenharia de Software — FATEC Itaquaquecetuba, 2026

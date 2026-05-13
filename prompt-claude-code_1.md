# Prompt para Claude Code — Aplicativo de Salão de Cabeleireiro

## Contexto

Crie um aplicativo web completo para um salão de cabeleireiro usando **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS** e **Supabase** como banco de dados. O sistema tem dois tipos de usuário: **cliente** e **profissional (admin)**.

---

## Stack

- Next.js 14 com App Router
- TypeScript
- Tailwind CSS
- Supabase (banco de dados + auth)
- `@supabase/supabase-js` e `@supabase/ssr`
- `date-fns` para manipulação de datas
- `react-day-picker` para o calendário de agendamento
- `sonner` para notificações toast
- `lucide-react` para todos os ícones da interface

---

## Banco de Dados — Supabase

Crie o seguinte schema SQL (inclua num arquivo `supabase/schema.sql`):

```sql
-- Clientes
create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  created_at timestamptz default now()
);

-- Agendamentos
create table appointments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  service text not null,
  payment_method text not null,
  date date not null,
  time text not null,
  status text default 'confirmed',
  created_at timestamptz default now()
);

-- Datas bloqueadas manualmente pelo admin (além de dom e seg que são automáticos)
create table blocked_dates (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  reason text
);

-- Horários bloqueados por dia da semana (ex: horário de almoço)
-- day_of_week: 0=domingo, 1=segunda, ..., 6=sábado
create table blocked_times (
  id uuid primary key default gen_random_uuid(),
  day_of_week integer, -- null = vale para todos os dias
  start_time text not null, -- formato "HH:MM"
  end_time text not null,   -- formato "HH:MM"
  label text                -- ex: "Horário de almoço"
);

-- Configurações gerais do salão
create table settings (
  key text primary key,
  value text not null
);

-- Valores padrão de configuração
insert into settings (key, value) values
  ('open_time', '09:00'),
  ('close_time', '19:00'),
  ('slot_duration_minutes', '60'),
  ('salon_name', 'Salão da Beleza');
```

---

## Variáveis de Ambiente

Crie `.env.local.example`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
ADMIN_PASSWORD=admin123
```

---

## Estrutura de Arquivos

```
app/
  page.tsx                        # Tela inicial: novo cliente ou já cadastrado
  layout.tsx                      # Layout global com fonte e fundo
  globals.css

  register/
    page.tsx                      # Cadastro de novo cliente (nome + telefone)

  services/
    page.tsx                      # Lista de serviços disponíveis

  payment/
    page.tsx                      # Escolha de forma de pagamento

  schedule/
    page.tsx                      # Calendário + horários disponíveis

  confirmation/
    page.tsx                      # Resumo do agendamento concluído

  admin/
    page.tsx                      # Login do admin (senha simples)
    layout.tsx                    # Layout do painel admin

    dashboard/
      page.tsx                    # Lista de agendamentos do dia / semana

    settings/
      page.tsx                    # Configurações: bloquear datas, horário de almoço, horário de funcionamento

lib/
  supabase/
    client.ts                     # createBrowserClient
    server.ts                     # createServerClient
  utils.ts                        # funções auxiliares (gerar slots, verificar bloqueios, etc.)
  types.ts                        # tipos TypeScript

components/
  ui/
    Button.tsx
    Input.tsx
    Card.tsx
    Badge.tsx
  ServiceCard.tsx
  TimeSlotPicker.tsx
  AppointmentCard.tsx
```

---

## Fluxo do Cliente (passo a passo)

### 1. Tela Inicial — `/`
- Pergunta: "Você é novo por aqui ou já tem cadastro?"
- Dois botões grandes: **"Primeira vez"** e **"Já tenho cadastro"**
- "Primeira vez" → vai para `/register`
- "Já tenho cadastro" → exibe campo para digitar o telefone cadastrado → busca no Supabase → se encontrar, salva no `sessionStorage` e vai para `/services` → se não encontrar, exibe erro amigável

### 2. Cadastro — `/register`
- Campos: Nome completo, Telefone
- Validação: nome não vazio, telefone com pelo menos 10 dígitos
- Ao submeter: insere na tabela `clients` via Supabase
- Se telefone já existir: mostrar erro "Telefone já cadastrado, faça login"
- Após cadastro com sucesso: salva cliente no `sessionStorage` e redireciona para `/services`

### 3. Serviços — `/services`
- Exibe cards com os seguintes serviços. **Não use emojis em lugar nenhum da aplicação.** Use ícones do `lucide-react` para representar cada serviço e qualquer outro elemento visual:
  - Corte — ícone `Scissors` — R$ 60
  - Chapinha — ícone `Flame` — R$ 50
  - Botox Capilar — ícone `Sparkles` — R$ 180
  - Progressiva — ícone `Wind` — R$ 250
  - Luzes — ícone `Sun` — R$ 200
  - Coloração — ícone `Palette` — R$ 120
  - Hidratação — ícone `Droplets` — R$ 80
  - Permanente — ícone `RefreshCw` — R$ 150
- Ao selecionar um serviço, salva no `sessionStorage` e vai para `/payment`

### 4. Pagamento — `/payment`
- Exibe o serviço escolhido no topo
- Opções de pagamento (cards clicáveis), usando ícones do `lucide-react` — sem emojis:
  - Cartão de Crédito/Débito — ícone `CreditCard`
  - Pix — ícone `QrCode`
  - Dinheiro (à vista) — ícone `Banknote`
- **Pagamento é apenas visual — sem integração real**
- Ao selecionar: salva no `sessionStorage` e vai para `/schedule`

### 5. Agendamento — `/schedule`
- Exibe calendário usando `react-day-picker`
- **Domingos e Segundas são automaticamente desabilitados** (verificar `getDay() === 0 || getDay() === 1`)
- Datas na tabela `blocked_dates` também são desabilitadas
- Ao selecionar uma data, buscar os horários disponíveis:
  - Buscar configurações de `open_time`, `close_time`, `slot_duration_minutes` da tabela `settings`
  - Gerar todos os slots entre `open_time` e `close_time`
  - Remover slots que estão em `blocked_times` para aquele `day_of_week`
  - Remover slots que já têm agendamento na tabela `appointments` para aquela data
  - Exibir os slots disponíveis como botões
- Ao selecionar horário: salva no `sessionStorage` e exibe botão "Confirmar Agendamento"
- Ao confirmar: insere na tabela `appointments` com todos os dados do `sessionStorage`
- Redireciona para `/confirmation`

### 6. Confirmação — `/confirmation`
- Exibe resumo completo:
  - Nome do cliente
  - Serviço escolhido
  - Forma de pagamento
  - Data e horário do agendamento
- Botão "Novo Agendamento" que limpa o `sessionStorage` e volta para `/`
- Design de "sucesso" com animação ou ícone de check verde

---

## Painel Admin

### Login — `/admin`
- Campo de senha simples
- Compara com `process.env.ADMIN_PASSWORD` (via API route)
- Salva flag `isAdmin=true` no `sessionStorage`
- Redireciona para `/admin/dashboard`

### Dashboard — `/admin/dashboard`
- Exibe agendamentos agrupados por data (começando pelo dia atual)
- Cada card de agendamento mostra:
  - Nome e telefone do cliente
  - Serviço
  - Forma de pagamento
  - Horário
  - Status (badge colorido)
- Filtros: Hoje / Esta semana / Todos
- Botão de logout

### Configurações — `/admin/settings`
Três seções:

**1. Horário de Funcionamento**
- Inputs de `open_time` e `close_time`
- Salva na tabela `settings`

**2. Horário de Almoço / Bloqueios Recorrentes**
- Lista os registros da tabela `blocked_times`
- Formulário para adicionar: dia da semana (ou "todos os dias"), hora início, hora fim, label
- Botão de remover cada item

**3. Bloquear Datas Específicas**
- Calendário para selecionar uma data
- Campo de motivo (opcional)
- Insere na tabela `blocked_dates`
- Lista as datas já bloqueadas com botão de remover

---

## Regra Global de Ícones

**Proibido usar emojis em qualquer parte da aplicação** — nem em botões, títulos, cards, toasts, mensagens de erro, nem no painel admin. Use exclusivamente ícones do pacote `lucide-react`. Isso vale para 100% da interface.

---

## Design Visual

Use um tema **elegante e feminino** condizente com salão de beleza:

- **Paleta de cores:** tons de rosé, nude e dourado
  - Primary: `#C9956A` (terracota dourado)
  - Secondary: `#F5EDE3` (nude claro)
  - Accent: `#8B5E52` (rosé escuro)
  - Background: `#FDF8F5`
  - Text: `#3D2B1F`
- **Fontes:** usar Google Fonts — `Playfair Display` para títulos, `DM Sans` para corpo
- **Estilo:** cards com bordas arredondadas suaves, sombras delicadas, ícones emoji nos serviços
- **Botões:** arredondados, com hover suave, cor primary
- Tela inicial com nome do salão em destaque e uma tagline
- Cada tela deve ter um indicador de progresso (ex: etapas 1 de 5, 2 de 5...)

---

## API Routes

Crie as seguintes rotas em `app/api/`:

```
app/api/
  clients/
    route.ts         # GET (buscar por phone), POST (criar cliente)
  appointments/
    route.ts         # GET (listar), POST (criar agendamento)
  slots/
    route.ts         # GET ?date=YYYY-MM-DD → retorna slots disponíveis
  admin/
    login/
      route.ts       # POST → valida senha
    blocked-dates/
      route.ts       # GET, POST, DELETE
    blocked-times/
      route.ts       # GET, POST, DELETE
    settings/
      route.ts       # GET, PUT
```

Todas as rotas do admin devem verificar um header `x-admin-token` ou cookie antes de responder.

---

## Utilitários importantes em `lib/utils.ts`

```typescript
// Gera array de slots de tempo entre start e end com intervalo de minutos
export function generateTimeSlots(start: string, end: string, intervalMinutes: number): string[]

// Verifica se uma data é domingo ou segunda
export function isBlockedWeekday(date: Date): boolean

// Formata data para exibição em português
export function formatDatePTBR(date: Date): string

// Filtra slots bloqueados pelo horário de almoço/bloqueios recorrentes
export function filterBlockedTimes(slots: string[], blockedTimes: BlockedTime[], dayOfWeek: number): string[]
```

---

## Tipos TypeScript em `lib/types.ts`

```typescript
export interface Client {
  id: string
  name: string
  phone: string
  created_at: string
}

export interface Appointment {
  id: string
  client_id: string
  service: string
  payment_method: string
  date: string
  time: string
  status: string
  created_at: string
  clients?: Client
}

export interface BlockedDate {
  id: string
  date: string
  reason?: string
}

export interface BlockedTime {
  id: string
  day_of_week: number | null
  start_time: string
  end_time: string
  label?: string
}

export interface Settings {
  open_time: string
  close_time: string
  slot_duration_minutes: string
  salon_name: string
}

export type Service = {
  id: string
  name: string
  emoji: string
  price: number
  duration: number
}

export type PaymentMethod = 'credit_card' | 'pix' | 'cash'
```

---

## Observações Finais

1. Use `sessionStorage` para passar dados entre as etapas do fluxo do cliente (não use URL params)
2. Sempre que buscar no Supabase no lado do cliente, use o `createBrowserClient`; nas API routes use o `createServerClient` com a service role key
3. Trate todos os erros com mensagens amigáveis em português
4. O campo de telefone deve ter máscara visual `(XX) XXXXX-XXXX`
5. O calendário deve iniciar sempre no mês atual e não permitir datas passadas
6. A aplicação deve ser responsiva (mobile-first)
7. Adicione um `README.md` com instruções de como configurar o Supabase e rodar o projeto localmente
8. O fluxo admin deve ser acessível via `/admin` com link discreto no rodapé da tela inicial

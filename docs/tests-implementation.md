# Implementação de Testes — degusta-webAdmin

## O que foi feito

Implementada a arquitetura de testes baseada no guia `tests.md`, adaptada ao contexto do degusta-webAdmin (plataforma de gestão de pedidos/produtos, não sistema escolar).

### Stack utilizada

| Camada | Ferramenta |
|--------|-----------|
| Unit / Integração | **Jest 30** + **ts-jest** + **React Testing Library** |
| Setup de testes | `@testing-library/jest-dom` (matchers customizados) |
| E2E | **Playwright** |
| Mock de API | **MSW** (Mock Service Worker) configurado mas não utilizado nos primeiros testes (usámos `jest.mock` por simplicidade) |

### Estrutura criada

```
tests/
├── unit/
│   ├── hooks/
│   │   ├── useAuth.test.ts          → 14 testes (login, register, logout, user state)
│   │   ├── useCoupons.test.tsx      → 7 testes (list, create, update, delete)
│   │   ├── useTickets.test.tsx      → 8 testes (list, detail, mark printed, print)
│   │   ├── useRoles.test.tsx        → 8 testes (list, create, update, delete)
│   │   ├── useCategories.test.tsx   → 8 testes (list, create, update, delete)
│   │   ├── useMotoboys.test.tsx     → 7 testes (list, delete, sendOrder)
│   │   ├── useInventory.test.tsx    → 18 testes (CRUD, paginação, SSE, modais)
│   │   ├── use-marketing.test.tsx   → 7 testes (list, create, update, delete)
│   │   ├── useRecentOrders.test.tsx → 9 testes (list, advance, reject, SSE, 403)
│   │   └── useOrderSSE.test.tsx     → 8 testes (EventSource, create, update)
│   ├── components/
│   │   ├── PermissionDenied.test.tsx  → 3 testes (render, with/without feature)
│   │   ├── Skeleton.test.tsx          → 3 testes (render, className, props)
│   │   ├── When.test.tsx              → 6 testes (true, false, Else, functions)
│   │   ├── LoginForm.test.tsx         → 7 testes (render, validação, submit)
│   │   ├── MotoboysTable.test.tsx     → 8 testes (list, loading, empty, delete)
│   │   ├── AddProductModal.test.tsx   → 11 testes (modal, formulário, submit)
│   │   ├── BulkSmsDialog.test.tsx     → 6 testes (dialog, form, send)
│   │   ├── CouponsManager.test.tsx    → 12 testes (list, create, edit, delete)
│   │   ├── RolesManager.test.tsx      → 14 testes (CRUD, permissões, loading)
│   │   ├── TicketsPage.test.tsx       → 5 testes (render, stats, data)
│   │   ├── CategoriesManager.test.tsx → 9 testes (skeleton, list, create, edit)
│   │   ├── InventoryTable.test.tsx    → 8 testes (tabs, loading, error, table)
│   │   ├── CreatePost.test.tsx        → 7 testes (form, validação, submit, upload)
│   │   ├── EmployeeManagement.test.tsx→ 9 testes (loading, error, list, delete)
│   │   ├── OrderActions.test.tsx      → 6 testes (pending, accepted, dropdown)
│   │   └── order-motoboy-dropdown.test.tsx → 4 testes (list, select, empty)
│   ├── utils/
│   │   ├── rbac.test.ts              → 33 testes (can, getAllowed, ROLE_FEATURES)
│   │   ├── date.test.ts              → 4 testes (formatDateToApi)
│   │   ├── get-error-message.test.ts → 15 testes (vários tipos de erro)
│   │   └── roleMap.test.ts           → 11 testes (resolveRole, ROLE_ID_MAP)
│   ├── stores/
│   │   ├── useAuthStore.test.ts      → 4 testes (login, logout, tokens)
│   │   └── useChartFilterStore.test.ts → 5 testes (filter state)
│   ├── schemas/
│   │   ├── login.schema.test.ts      → 7 testes
│   │   ├── register.schema.test.ts   → 7 testes
│   │   └── employee.schema.test.ts   → 8 testes
│   └── services/
│       ├── products.service.test.ts  → 5 testes (CRUD completo)
│       ├── orders.service.test.ts    → 4 testes (list, advance, reject)
│       ├── coupons.service.test.ts   → 5 testes (CRUD completo)
│       ├── tickets.service.test.ts   → 6 testes (list, detail, preview, print, mark)
│       ├── roles.service.test.ts     → 6 testes (CRUD + permissions)
│       ├── categories.service.test.ts→ 5 testes (CRUD completo)
│       ├── motoboys.service.test.ts  → 4 testes (CRUD)
│       ├── marketing.service.test.ts → 5 testes (CRUD completo)
│       └── auth.service.test.ts      → 8 testes (login, register, getMe, logout, refresh)
├── integration/
│   └── api/
│       └── auth.test.ts             → 3 testes (login, refresh, register)
├── performance/
│   └── dynamic-imports.test.ts      → 3 testes (dynamic, loading, config)
├── e2e/
│   └── login.spec.ts               → 2 testes (Playwright)
├── fixtures/
│   └── index.ts                    → Mock data reutilizável
├── mocks/
│   └── style-mock.js              → Mock para ficheiros CSS
├── utils/
│   └── test-query-wrapper.tsx     → Helper para testar React Query hooks
└── setup/
    ├── jest.setup.ts               → Import do jest-dom
    ├── msw.ts                      → MSW server setup
    └── handlers.ts                 → MSW handlers
```

### Configurações criadas

| Ficheiro | Descrição |
|----------|-----------|
| `jest.config.js` | Configuração do Jest: jsdom, path alias `@/`, ts-jest, setup file |
| `playwright.config.ts` | Configuração do Playwright: chromium, dev server, report HTML |

### Scripts npm adicionados

```bash
npm test              # jest (modo normal)
npm run test:watch    # jest --watch
npm run test:coverage # jest --coverage
npm run test:e2e      # playwright test
npm run test:e2e:ui   # playwright test --ui
```

### Resultado actual

```
Test Suites: 46 passed, 46 total
Tests:       362 passed, 362 total
Time:        14.0s
```

**Evolução:**
| Fase | Testes | Suites |
|------|--------|--------|
| 1ª (base: utils, schemas, services, auth) | 92 | 15 |
| 2ª (hooks, componentes, pages, stores, performance) | 152 | 20 |
| 3ª (categorias, motoboys, marketing, inventory, login) | 278 | 36 |
| 4ª (auth.service, OrderActions, EmployeeManagement, SSE, recent orders) | 362 | 46 |

---

## Instruções para o desenvolvedor

### 1. Correr os testes

```bash
npm test                 # testes unitários + integração
npm run test:coverage    # com relatório de cobertura
npm run test:e2e         # testes E2E (requer servidor a correr)
```

### 2. Adicionar novos testes

- **Testes unitários**: colocar em `tests/unit/<module>/<nome>.test.ts`
- **Testes de integração**: colocar em `tests/integration/api/<nome>.test.ts`
- **Testes E2E**: colocar em `tests/e2e/<nome>.spec.ts`
- **Helpers**: colocar em `tests/utils/<nome>.ts` (ex.: `test-query-wrapper.tsx`)

Os path aliases `@/` funcionam nos testes tal como no código fonte.

Para testar hooks que usam React Query, usa o helper `tests/utils/test-query-wrapper.tsx`:

```ts
import { renderHook, waitFor } from "@testing-library/react";
import { useCoupons } from "@/hooks/useCoupons";
import { TestQueryWrapper } from "../../utils/test-query-wrapper";

it("fetches coupons", async () => {
  const { result } = renderHook(() => useCoupons(), {
    wrapper: TestQueryWrapper,
  });
  await waitFor(() => expect(result.current.isLoading).toBe(false));
});
```

### 3. Coisas a fazer manualmente

#### a) Instalar o Playwright (browsers) — necessário para E2E

```bash
npx playwright install
```

Isto descarrega o Chromium (e outros browsers se quiser). Sem isto os testes E2E não correm.

#### b) Verificar nos testes E2E os selectores reais da página de login

Os testes E2E assumem selectores como `input[type="tel"]` e `input[type="password"]`. Se o componente `LoginForm` usar outra nomenclatura (ex.: `input[name="phone"]`), é necessário ajustar os selectores em `tests/e2e/login.spec.ts`.

Para descobrir os selectores reais:

```bash
npm run dev
# abrir http://localhost:3000/login
# inspeccionar o HTML no browser
```

#### c) Cobertura de testes — expandir conforme necessário

Os 362 testes actuais cobrem:

- Utilitários puros (rbac, date, error message, roleMap) — **cobertura alta**
- Schemas de validação Zod (login, register, employee) — **cobertura alta**
- Services (products, orders, coupons, tickets, roles, categories, motoboys, marketing, auth) — **cobertura alta**
- Hooks (useAuth, useCoupons, useTickets, useRoles, useCategories, useMotoboys, useInventory, use-marketing, useRecentOrders, useOrderSSE) — **cobertura alta**
- Componentes React (PermissionDenied, Skeleton, When, LoginForm, MotoboysTable, AddProductModal, BulkSmsDialog, CouponsManager, RolesManager, CategoriesManager, InventoryTable, CreatePost, EmployeeManagement, OrderActions, order-motoboy-dropdown) — **cobertura alta**
- Páginas completas (TicketsPage) — **cobertura boa**
- Stores (useAuthStore, useChartFilterStore) — **cobertura alta**
- Performance (dynamic imports, loading.tsx, next.config) — **cobertura boa**

**Próximos candidatos** (não implementados):

1. **useNotifications** — hook com SSE e side effects
2. **export.service** — download CSV (blob, URL.createObjectURL)
3. **admin.service** — register, list, delete (já testado indirectamente via EmployeeManagement)
4. **Componentes de dashboard** — `RecentOrders.tsx`, `DashboardStats.tsx`
5. **Páginas completas** — `dashboard/orders/page.tsx`, `dashboard/products/page.tsx`, `dashboard/marketing/page.tsx`
6. **E2E adicionais** — fluxo completo de pedido (login → ver pedidos → aceitar)

#### d) MSW para testes de integração mais realistas

O MSW está configurado (`tests/setup/msw.ts` + `handlers.ts`) mas **não está ativo por omissão**. Para usar MSW em vez de `jest.mock`, é necessário:

1. Importar o server no ficheiro de teste:
   ```ts
   import { server } from "../../setup/msw";
   ```
2. No `beforeAll`/`afterAll` do teste:
   ```ts
   beforeAll(() => server.listen());
   afterEach(() => server.resetHandlers());
   afterAll(() => server.close());
   ```

#### e) CI/CD

Se for configurar CI, o comando de teste é apenas:

```bash
npm test
```

Para CI com E2E, é necessário:

```bash
npx playwright install
npm run test:e2e
```

---

## Problemas conhecidos / Notas

- `zod@4` pode ter mudanças na API de schemas. Os testes usam `safeParse` que é estável.
- O Jest 30 requer `setupFilesAfterEnv` (não `setupFilesAfterSetup` nem `setupFilesAfterFramework`).
- `@testing-library/jest-dom` import sem `/vitest` para compatibilidade com Jest.

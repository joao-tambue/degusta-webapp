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
│   │   ├── useAuth.test.ts         → 14 testes (login, register, logout, user state)
│   │   ├── useCoupons.test.tsx     → 7 testes (list, create, update, delete)
│   │   ├── useTickets.test.tsx     → 8 testes (list, detail, mark printed, print)
│   │   └── useRoles.test.tsx       → 8 testes (list, create, update, delete)
│   ├── components/
│   │   ├── PermissionDenied.test.tsx → 3 testes (render, with/without feature)
│   │   ├── Skeleton.test.tsx         → 3 testes (render, className, props)
│   │   └── When.test.tsx             → 6 testes (true, false, Else, functions)
│   ├── utils/
│   │   ├── rbac.test.ts              → 33 testes (can, getAllowed, ROLE_FEATURES)
│   │   ├── date.test.ts              → 4 testes (formatDateToApi)
│   │   ├── get-error-message.test.ts → 15 testes (vários tipos de erro)
│   │   └── roleMap.test.ts           → 11 testes (resolveRole, ROLE_ID_MAP)
│   ├── schemas/
│   │   ├── login.schema.test.ts      → 7 testes
│   │   ├── register.schema.test.ts   → 7 testes
│   │   └── employee.schema.test.ts   → 8 testes
│   └── services/
│       ├── products.service.test.ts  → 5 testes (CRUD completo)
│       ├── orders.service.test.ts    → 4 testes (list, advance, reject)
│       ├── coupons.service.test.ts   → 5 testes (CRUD completo)
│       ├── tickets.service.test.ts   → 6 testes (list, detail, preview, print, mark)
│       └── roles.service.test.ts     → 6 testes (CRUD + permissions)
├── integration/
│   └── api/
│       └── auth.test.ts             → 3 testes (login, refresh, register)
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
Test Suites: 20 passed, 20 total
Tests:       152 passed, 152 total
Time:        4.9s
```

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

Os 152 testes actuais cobrem:

- Utilitários puros (rbac, date, error message, roleMap) — **cobertura alta**
- Schemas de validação Zod (login, register, employee) — **cobertura alta**
- Services (products, orders, coupons, tickets, roles) — **cobertura alta**
- Hooks (useAuth, useCoupons, useTickets, useRoles) — **cobertura alta**
- Componentes React (PermissionDenied, Skeleton, When) — **cobertura boa**

**Próximos candidatos** (não implementados):

1. **Componentes mais complexos** — `CouponsManager.tsx`, `RolesManager.tsx` (têm UI com dialog, alert-dialog, formulários)
2. **Páginas completas** — `dashboard/tickets/page.tsx`, `dashboard/coupons/page.tsx`
3. **Performance tests** — verificar que dynamic imports e Suspense funcionam como esperado
4. **Store tests** — `useAuthStore`, `useChartFilterStore` com zustand (já mockadas indirectamente nos hooks)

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

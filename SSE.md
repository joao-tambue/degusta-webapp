# SSE — Server-Sent Events

## Visão Geral

O sistema usa **SSE (Server-Sent Events) com polling ao PostgreSQL**. Não é push real — eventos são persistidos numa tabela `api_sse_event` e as conexões HTTP longas polling a cada 1s para buscar novos eventos.

```mermaid
flowchart LR
    A[Model.save] --> B[signals.py]
    B --> C[(SSEEvent row)]
    C <--> D[event_stream generator<br/>polling a cada 1s]
    D --> E[StreamingHttpResponse<br/>text/event-stream]
    E --> F[EventSource do cliente]
```

---

## Canais

| Canal | View | Descrição | Autenticação |
|-------|------|-----------|-------------|
| `notifications` | `SSENotificationsView` | Notificações para utilizadores (eventos broadcast + targeted) | JWT ou ticket |
| `admin_stats` | `SSEAdminStatsView` | Estatísticas em tempo real para o painel admin | JWT ou ticket + `is_staff` |

---

## Fluxo de Autenticação (Ticket)

`EventSource` da Web API não suporta headers personalizados. Para evitar passar o JWT na URL (que aparece em logs/CDNs), usa-se um **ticket de uso único com 30s de validade**:

```
┌─────────┐          ┌──────────────┐
│ Cliente │  1.POST  │ /sse/ticket/ │
│         │─────────→│ ?channel=... │
│         │          │ Auth: Bearer │
│         │          │     JWT      │
│         │←─────────│              │
│         │  {ticket}│              │
│         │          └──────────────┘
│         │          ┌──────────────────┐
│         │ 2.GET   │ /sse/notificacoes│← Implementar no front
│         │─────────→│ /sse/admin/stats │
│         │ ?ticket= │                  │
│         │   xxx    └──────────────────┘
```

**Passo a passo:**
1. Cliente faz `POST /api/sse/ticket/?channel=notifications` com `Authorization: Bearer <JWT>`
2. Servidor cria `SSETicket` (token aleatório 48 bytes, 30s expiração) e retorna `{"ticket": "<id>", "expires_in": 30}`
3. Cliente abre `EventSource('/api/sse/notifications/?ticket=<id>')`
4. Servidor valida ticket, marca como consumido, e inicia o stream

> **Nota:** Se o ticket expirar, o cliente deve repetir os passos 1-3 (obter novo ticket e reconectar). O próprio navegador faz reconexão automática do `EventSource`, mas o ticket novo tem de ser passado.

---

## Consumir no Frontend

### Notificações (app mobile/web)

```javascript
// 1. Obter ticket
const resp = await fetch('/api/sse/ticket/?channel=notifications', {
  headers: { Authorization: 'Bearer <JWT>' },
});
const { ticket } = await resp.json();

// 2. Abrir conexão SSE
const evtSource = new EventSource('/api/sse/notifications/?ticket=' + ticket);

// Eventos sem tipo específico (event_type == "message")
evtSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Notificação recebida:', data);
};

// Eventos nomeados
evtSource.addEventListener('order_created', (event) => {
  const data = JSON.parse(event.data);
  console.log('Novo pedido:', data.order);
});

evtSource.addEventListener('order_updated', (event) => {
  const data = JSON.parse(event.data);
  console.log('Pedido atualizado:', data.order);
});

evtSource.addEventListener('notification_created', (event) => {
  const data = JSON.parse(event.data);
  console.log('Nova notificação:', data);
});

// Broadcast events (product_created, product_updated, marketing_created, marketing_updated)
evtSource.addEventListener('product_created', (event) => {
  const data = JSON.parse(event.data);
  console.log('Novo produto:', data.name);
});

evtSource.addEventListener('marketing_created', (event) => {
  const data = JSON.parse(event.data);
  console.log('Nova campanha:', data.title);
});
```

### Admin Stats (painel admin)

```javascript
// 1. Obter ticket
const resp = await fetch('/api/sse/ticket/?channel=admin_stats', {
  headers: { Authorization: 'Bearer <JWT>' },
});
const { ticket } = await resp.json();

// 2. Abrir conexão SSE
const evtSource = new EventSource('/api/sse/admin/stats/?ticket=' + ticket);

evtSource.addEventListener('new_order', (event) => {
  const data = JSON.parse(event.data);
  console.log('Novo pedido:', data);
  // { order_id, status, total, customer_name, customer_phone, items, ... }
});

evtSource.addEventListener('order_status_changed', (event) => {
  const data = JSON.parse(event.data);
  console.log('Status alterado:', data);
  // { order_id, status }
});

evtSource.addEventListener('user_created', (event) => {
  const data = JSON.parse(event.data);
  console.log('Novo utilizador:', data);
});

// Evento genérico de stats (stats_updated)
evtSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.event === 'stats_updated') {
    console.log('Stats atualizados — fazer refresh');
  }
};
```

---

## Eventos Disponíveis

### Canal: `notifications`

| Event Type | Disparado por | Descrição | Targeted? |
|-----------|--------------|-----------|-----------|
| `message` (default) | Vários | Evento genérico | Depende |
| `order_created` | `Order.created=True` | Utilizador fez um pedido | ✅ (user_id = customer.id) |
| `order_updated` | `Order.created=False` | Status do pedido mudou | ✅ (user_id = customer.id) |
| `product_created` | `Product` criado | Novo produto adicionado | ❌ (broadcast) |
| `product_updated` | `Product` atualizado | Produto modificado | ❌ (broadcast) |
| `marketing_created` | `Marketing` criado | Nova campanha | ❌ (broadcast) |
| `marketing_updated` | `Marketing` atualizado | Campanha modificada | ❌ (broadcast) |
| `notification_created` | `Notification` criado | Notificação administrativa | ✅ (user_id = customer.id) |

### Canal: `admin_stats`

| Event Type | Disparado por | Descrição |
|-----------|--------------|-----------|
| `message` (default) | `broadcast_stats()` sem dados | Stats desatualizados |
| `new_order` | `CheckoutService.process_checkout()` | Novo pedido feito (dados completos com items) |
| `order_status_changed` | `Order.created=False` | Status de pedido alterado |
| `user_created` | `User` criado | Novo utilizador registado |

---

## Como Adicionar um Novo Evento

**No backend**, em qualquer parte do código:

```python
from api.signals import broadcast_notification, broadcast_stats

# Notificação para um utilizador específico
broadcast_notification(
    {"event": "meu_evento", "key": "value"},
    user_id=user.id,  # Opcional — se omitido, é broadcast
)

# Evento para admin_stats
broadcast_stats({
    "event": "meu_evento_admin",
    "key": "value",
})
```

**No frontend**, basta ouvir o evento:

```javascript
evtSource.addEventListener('meu_evento', (event) => {
  const data = JSON.parse(event.data);
  // tratar...
});
```

---

## Detalhes Técnicos

- **Polling interval:** 1 segundo (`SSE_POLL_INTERVAL`)
- **Keepalive:** a cada 30 segundos (`SSE_KEEPALIVE_INTERVAL`) — evita que proxies/firewalls encerrem a conexão
- **Batch size:** max 50 eventos por poll
- **Conexões idle:** `close_old_connections()` é chamado quando não há eventos, para evitar acumular conexões DB abertas
- **Nginx:** response inclui `X-Accel-Buffering: no` para evitar buffering no nginx
- **Headers:** `Cache-Control: no-cache` — desativa caching do browser/proxy

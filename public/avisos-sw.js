const HOME = "/dashboard";

const pageOf = ({ type, order_id: order, screen }) => {
  if (type !== "new_order") return HOME;
  return screen === "kitchen"
    ? `${HOME}/tickets`
    : `${HOME}/orders?pedido=${encodeURIComponent(order)}`;
};

const openPanels = () =>
  self.clients.matchAll({ type: "window", includeUncontrolled: true });

const readMessage = (event) => {
  try {
    return event.data.json();
  } catch {
    return {};
  }
};

async function showNotice({ notification = {}, data = {} }) {
  const panels = await openPanels();
  if (panels.some(({ visibilityState }) => visibilityState === "visible")) {
    return;
  }
  const isOrder = data.type === "new_order";
  await self.registration.showNotification(notification.title || "Degusta", {
    body: notification.body,
    icon: "/painel/aviso.png",
    tag: isOrder ? `pedido:${data.order_id}` : `aviso:${data.notification_id}`,
    lang: "pt",
    requireInteraction: isOrder,
    data: { url: pageOf(data) },
  });
}

async function openPage(url) {
  const panels = await openPanels();
  const panel = panels.find((client) =>
    new URL(client.url).pathname.startsWith(HOME),
  );
  if (!panel) {
    await self.clients.openWindow(url);
    return;
  }
  await panel.focus();
  panel.postMessage({ type: "degusta:abrir", url });
}

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);

self.addEventListener("push", (event) =>
  event.waitUntil(showNotice(readMessage(event))),
);

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(openPage(event.notification.data?.url || HOME));
});

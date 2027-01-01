import { firebaseConfig } from "@/constants/firebase";
import { api } from "@/lib/axions";

const WORKER = "/avisos-sw.js";

export const canNotify = (): boolean =>
  typeof window !== "undefined" &&
  "Notification" in window &&
  "serviceWorker" in navigator;

export const noticesAllowed = (): boolean =>
  canNotify() && Notification.permission === "granted";

export const orderTag = (id: string | number): string => `pedido:${id}`;

async function startWorker(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register(WORKER);
  return navigator.serviceWorker.ready;
}

export async function connectPush(): Promise<void> {
  const worker = await startWorker();
  if (!firebaseConfig.appId) return;
  const [{ getApps, initializeApp }, { getMessaging, getToken, isSupported }] =
    await Promise.all([import("firebase/app"), import("firebase/messaging")]);
  if (!(await isSupported())) return;
  const token = await getToken(
    getMessaging(getApps()[0] ?? initializeApp(firebaseConfig)),
    { serviceWorkerRegistration: worker },
  );
  if (token) await api.post("/push/devices/", { token, platform: "web" });
}

export async function disconnectPush(): Promise<void> {
  if (!canNotify()) return;
  const worker = await navigator.serviceWorker.getRegistration(WORKER);
  const subscription = await worker?.pushManager?.getSubscription();
  await subscription?.unsubscribe();
}

type OrderNotice = {
  id: string | number;
  text: string;
  url: string;
  silent: boolean;
};

export async function showOrderNotice({ id, text, url, silent }: OrderNotice) {
  if (!noticesAllowed()) return;
  const worker = await navigator.serviceWorker.getRegistration(WORKER);
  await worker?.showNotification("Pedido novo", {
    body: text,
    icon: "/painel/aviso.png",
    tag: orderTag(id),
    lang: "pt",
    requireInteraction: true,
    silent,
    data: { url },
  });
}

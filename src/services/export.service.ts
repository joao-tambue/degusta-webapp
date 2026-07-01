import { api } from "@/lib/axions"

async function downloadCsv(url: string, filename: string) {
  const response = await api.get(url, { responseType: "blob" })
  const blob = new Blob([response.data], { type: "text/csv" })
  const urlObj = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = urlObj
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(urlObj)
}

export const exportService = {
  orders: () => downloadCsv("/admin/export/orders/", "pedidos.csv"),
  products: () => downloadCsv("/admin/export/products/", "produtos.csv"),
  users: () => downloadCsv("/admin/export/users/", "utilizadores.csv"),
}

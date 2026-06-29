import { api } from "@/lib/axions"

export const exportService = {
  async downloadOrders(): Promise<void> {
    const { data } = await api.get("/admin/export/orders/", {
      responseType: "blob",
    })
    downloadBlob(data, "orders.csv")
  },

  async downloadProducts(): Promise<void> {
    const { data } = await api.get("/admin/export/products/", {
      responseType: "blob",
    })
    downloadBlob(data, "products.csv")
  },

  async downloadUsers(): Promise<void> {
    const { data } = await api.get("/admin/export/users/", {
      responseType: "blob",
    })
    downloadBlob(data, "users.csv")
  },
}

function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  window.URL.revokeObjectURL(url)
}

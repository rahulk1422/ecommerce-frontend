import api from "./api";

export async function createOrder(order) {
  const response = await api.post("/orders", order);
  return response.data;
}

export async function getMyOrders() {
  const response = await api.get("/orders/my");
  return response.data;
}

export async function getAllOrders() {
  const response = await api.get("/admin/orders");
  return response.data;
}

export async function updateOrderStatus(id, status) {
  const response = await api.put(`/admin/orders/${id}/status`, { status });
  return response.data;
}
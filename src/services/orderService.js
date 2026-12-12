import api from "./api";

export async function createOrder(order) {
  const response = await api.post("/orders", order);
  return response.data;
}

export async function getMyOrders() {
  const response = await api.get("/orders/my");
  return response.data;
}
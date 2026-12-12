import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyOrders } from "../services/orderService";
import Button from "../components/common/Button";

const statusStyles = {
  PLACED: "bg-blue-50 text-blue-700",
  CONFIRMED: "bg-indigo-50 text-indigo-700",
  SHIPPED: "bg-yellow-50 text-yellow-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-600",
};

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyOrders()
      .then((data) => setOrders(data))
      .catch(() => setError("Could not load your orders."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-center text-gray-500 py-20">Loading orders...</p>;
  }

  if (error) {
    return <p className="text-center text-danger py-20">{error}</p>;
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-dark mb-2">No orders yet</h1>
        <p className="text-gray-500 mb-6">When you place an order, it will show up here.</p>
        <Link to="/shop">
          <Button>Start Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-dark mb-8">
        My Orders ({orders.length})
      </h1>

      <div className="space-y-5">
        {orders.map((order) => (
          <div key={order.id} className="border border-gray-200 rounded-xl p-5">

            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <p className="font-semibold text-dark">Order #{order.id}</p>
                <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
              </div>

              <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyles[order.status]}`}>
                {order.status}
              </span>
            </div>

            <div className="space-y-2 border-t border-gray-100 pt-4">
              {order.items.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span className="text-dark">
                    {item.name} <span className="text-gray-500">× {item.quantity}</span>
                  </span>
                  <span>${item.lineTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between font-bold text-dark border-t border-gray-100 mt-4 pt-4">
              <span>Total</span>
              <span>${order.total.toFixed(2)}</span>
            </div>

            <p className="text-xs text-gray-500 mt-3">
              Delivering to: {order.fullName}, {order.address}
            </p>

          </div>
        ))}
      </div>
    </div>
  );
}

export default MyOrders;
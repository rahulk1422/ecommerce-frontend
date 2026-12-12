import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { getAllOrders, updateOrderStatus } from "../../services/orderService";

const STATUSES = ["PLACED", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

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

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    getAllOrders()
      .then((data) => setOrders(data))
      .catch(() => setLoadError("Could not load orders."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-center text-gray-500 py-20">Loading orders...</p>;
  }

  if (loadError) {
    return <p className="text-center text-danger py-20">{loadError}</p>;
  }

  const visibleOrders =
    filter === "ALL" ? orders : orders.filter((order) => order.status === filter);

  const handleStatusChange = async (order, newStatus) => {
    if (newStatus === "CANCELLED") {
      const confirmed = window.confirm(
        "Cancel this order? The stock will be added back."
      );

      if (!confirmed) {
        return;
      }
    }

    try {
      const updated = await updateOrderStatus(order.id, newStatus);
      setOrders(orders.map((o) => (o.id === updated.id ? updated : o)));
      toast.success(`Order #${order.id} is now ${newStatus}`);
    } catch (err) {
      const message =
        err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : "Could not update the order.";
      toast.error(message);
    }
  };

  return (
    <div>

      <h1 className="text-2xl font-bold text-dark mb-4">
        Orders ({orders.length})
      </h1>

      <div className="flex flex-wrap gap-2 mb-6">
        {["ALL", ...STATUSES].map((name) => {
          let tabStyle = "border border-gray-300 text-dark hover:bg-gray-bg";

          if (filter === name) {
            tabStyle = "bg-primary text-white";
          }

          return (
            <button
              key={name}
              onClick={() => setFilter(name)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${tabStyle}`}
            >
              {name}
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-sm min-w-[800px]">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-200">
              <th className="py-3 font-medium">Order</th>
              <th className="py-3 font-medium">Customer</th>
              <th className="py-3 font-medium">Items</th>
              <th className="py-3 font-medium">Date</th>
              <th className="py-3 font-medium">Total</th>
              <th className="py-3 font-medium">Status</th>
            </tr>
          </thead>

          <tbody>
            {visibleOrders.map((order) => {
              const isFinished =
                order.status === "DELIVERED" || order.status === "CANCELLED";

              return (
                <tr key={order.id} className="border-b border-gray-100 last:border-0 align-top">
                  <td className="py-3 font-medium text-dark">#{order.id}</td>

                  <td className="py-3">
                    <p className="text-dark">{order.fullName}</p>
                    <p className="text-xs text-gray-500">{order.phone}</p>
                  </td>

                  <td className="py-3 text-xs text-gray-600">
                    {order.items.map((item) => (
                      <p key={item.productId}>
                        {item.name} × {item.quantity}
                      </p>
                    ))}
                  </td>

                  <td className="py-3 text-gray-500">{formatDate(order.createdAt)}</td>
                  <td className="py-3 font-medium text-dark">${order.total.toFixed(2)}</td>

                  <td className="py-3">
                    <select
                      value={order.status}
                      disabled={isFinished}
                      onChange={(e) => handleStatusChange(order, e.target.value)}
                      className={`rounded-full px-3 py-1 text-xs font-medium border-0 disabled:opacity-70 ${statusStyles[order.status]}`}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              );
            })}

            {visibleOrders.length === 0 && (
              <tr>
                <td colSpan="6" className="py-10 text-center text-gray-500">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default AdminOrders;
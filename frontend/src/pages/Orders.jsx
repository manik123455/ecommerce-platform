// import { useEffect, useState } from "react";
// import api from "../api/axios";

// const Orders = () => {
//   const [orders, setOrders] = useState([]);

//   const fetchOrders = async () => {
//     try {
//       const res = await api.get("/orders/my-orders");
//       setOrders(res.data);
//     } catch (error) {
//       alert(error.response?.data?.message || "Failed to fetch orders");
//     }
//   };

//   useEffect(() => {
//     fetchOrders();
//   }, []);

//   return (
//     <div>
//       <h1>My Orders</h1>

//       {orders.length === 0 ? (
//         <p className="empty-text">No orders found.</p>
//       ) : (
//         <div className="orders-list">
//           {orders.map((order) => (
//             <div className="order-card" key={order.order_id}>
//               <div className="order-header">
//                 <h3>Order #{order.order_id}</h3>
//                 <span>{order.status}</span>
//               </div>

//               <p>Total: ₹{order.total_amount}</p>

//               <div>
//                 {order.items.map((item) => (
//                   <p key={item.product_id}>
//                     {item.name} × {item.quantity} - ₹{item.price}
//                   </p>
//                 ))}
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default Orders;

import { useEffect, useState } from "react";
import api from "../api/axios";

const Orders = () => {
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/orders/my-orders");
      setOrders(res.data);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to fetch orders");
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const cancelOrder = async (orderId) => {
    const confirmCancel = window.confirm("Cancel this order?");

    if (!confirmCancel) return;

    try {
      await api.put(`/orders/${orderId}/cancel`);
      alert("Order cancelled");
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to cancel order");
    }
  };

  return (
    <div>
      <h1>My Orders</h1>

      {orders.length === 0 ? (
        <p className="empty-text">No orders found.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order.order_id}>
              <div className="order-header">
                <h3>Order #{order.order_id}</h3>
                <span>{order.status}</span>
              </div>

              <p>Total: ₹{order.total_amount}</p>
              <p>Payment: {order.payment_method}</p>
              <p>Payment Status: {order.payment_status}</p>

              <div>
                {order.items.map((item) => (
                  <p key={item.product_id}>
                    {item.name} × {item.quantity} - ₹{item.price}
                  </p>
                ))}
              </div>

              {order.status === "pending" && (
                <button
                  className="danger-button"
                  onClick={() => cancelOrder(order.order_id)}
                >
                  Cancel Order
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
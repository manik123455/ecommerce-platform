// import { useEffect } from "react";
// import api from "../api/axios";
// import { useCart } from "../context/CartContext";
// import { useNavigate } from "react-router-dom";

// const Cart = () => {
//   const { cartItems, fetchCart } = useCart();

//   useEffect(() => {
//     fetchCart();
//   }, []);

//   const updateQuantity = async (cartItemId, quantity) => {
//     if (quantity < 1) return;

//     try {
//       await api.put(`/cart/${cartItemId}`, { quantity });
//       fetchCart();
//     } catch (error) {
//       alert(error.response?.data?.message || "Failed to update cart");
//     }
//   };

//   const removeItem = async (cartItemId) => {
//     try {
//       await api.delete(`/cart/${cartItemId}`);
//       fetchCart();
//     } catch (error) {
//       alert(error.response?.data?.message || "Failed to remove item");
//     }
//   };

//   const total = cartItems.reduce((sum, item) => {
//     const price = Number(item.discount_price || item.price);
//     return sum + price * item.quantity;
//   }, 0);

//   return (
//     <div>
//       <h1>Your Cart</h1>

//       {cartItems.length === 0 ? (
//         <p className="empty-text">Your cart is empty.</p>
//       ) : (
//         <div className="cart-layout">
//           <div className="cart-list">
//             {cartItems.map((item) => (
//               <div className="cart-item" key={item.cart_item_id}>
//                 <img src={item.images?.[0]} alt={item.name} />

//                 <div>
//                   <h3>{item.name}</h3>
//                   <p>₹{item.discount_price || item.price}</p>

//                   <div className="quantity-row">
//                     <button
//                       onClick={() =>
//                         updateQuantity(item.cart_item_id, item.quantity - 1)
//                       }
//                     >
//                       -
//                     </button>

//                     <span>{item.quantity}</span>

//                     <button
//                       onClick={() =>
//                         updateQuantity(item.cart_item_id, item.quantity + 1)
//                       }
//                     >
//                       +
//                     </button>
//                   </div>

//                   <button
//                     onClick={() => removeItem(item.cart_item_id)}
//                     className="danger-button"
//                   >
//                     Remove
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>

//           <div className="cart-summary">
//             <h2>Order Summary</h2>
//             <p>Total: ₹{total.toFixed(2)}</p>
//             <p className="small-note">
//               Checkout uses your saved address id 1 for now.
//             </p>
//             <button
//               className="primary-button"
//               onClick={async () => {
//                 try {
//                   await api.post("/orders", {
//                     address_id: 1,
//                     payment_method: "COD",
//                   });

//                   alert("Order placed successfully");
//                   fetchCart();
//                 } catch (error) {
//                   alert(error.response?.data?.message || "Order failed");
//                 }
//               }}
//             >
//               Place Order
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Cart;
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, fetchCart } = useCart();

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (cartItemId, quantity) => {
    if (quantity < 1) return;

    try {
      await api.put(`/cart/${cartItemId}`, { quantity });
      fetchCart();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update cart");
    }
  };

  const removeItem = async (cartItemId) => {
    try {
      await api.delete(`/cart/${cartItemId}`);
      fetchCart();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to remove item");
    }
  };

  const total = cartItems.reduce((sum, item) => {
    const price = Number(item.discount_price || item.price);
    return sum + price * item.quantity;
  }, 0);

  return (
    <div>
      <h1>Your Cart</h1>

      {cartItems.length === 0 ? (
        <p className="empty-text">Your cart is empty.</p>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {cartItems.map((item) => (
              <div className="cart-item" key={item.cart_item_id}>
                <img src={item.images?.[0]} alt={item.name} />

                <div>
                  <h3>{item.name}</h3>
                  <p>₹{item.discount_price || item.price}</p>

                  <div className="quantity-row">
                    <button
                      onClick={() =>
                        updateQuantity(item.cart_item_id, item.quantity - 1)
                      }
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(item.cart_item_id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => removeItem(item.cart_item_id)}
                    className="danger-button"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            <p>Total: ₹{total.toFixed(2)}</p>

            <button
              className="primary-button"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
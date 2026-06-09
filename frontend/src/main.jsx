import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import "./index.css";
import { Toaster } from "react-hot-toast";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <CartProvider>
        <App />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            success: {
              style: {
                background: "#ffffff",
                color: "#111111",
                borderLeft: "5px solid #168342",
              },
            },
            error: {
              style: {
                background: "#ffffff",
                color: "#111111",
                borderLeft: "5px solid #c62828",
              },
            },
          }}
        />
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>
);

// ReactDOM.createRoot(document.getElementById("root")).render(

//   <React.StrictMode>
//     <BrowserRouter>
//       <CartProvider>
//         <App />

//       </CartProvider>
//     </BrowserRouter>
//   </React.StrictMode>
// );
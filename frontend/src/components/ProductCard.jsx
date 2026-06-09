// import { useCart } from "../context/CartContext";

// const ProductCard = ({ product }) => {
//   const { addToCart } = useCart();

//   const handleAddToCart = async () => {
//     const token = localStorage.getItem("token");

//     if (!token) {
//       alert("Please login first");
//       return;
//     }

//     try {
//       await addToCart(product.id, 1);
//       alert("Product added to cart");
//     } catch (error) {
//       alert(error.response?.data?.message || "Failed to add product");
//     }
//   };

//   const imageUrl = product.images?.[0];

//   return (
//     <div className="product-card">
//       <img src={imageUrl} alt={product.name} className="product-image" />

//       <div className="product-info">
//         <p className="product-category">{product.category}</p>
//         <h3>{product.name}</h3>
//         <p className="product-brand">{product.brand}</p>

//         <div className="price-row">
//           <span className="discount-price">₹{product.discount_price}</span>
//           <span className="actual-price">₹{product.price}</span>
//         </div>

//         <p className="rating">⭐ {product.rating}</p>

//         <button onClick={handleAddToCart} className="primary-button">
//           Add to Cart
//         </button>
//       </div>
//     </div>
//   );
// };

// export default ProductCard;
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  // const handleAddToCart = async () => {
  //   const token = localStorage.getItem("token");

  //   if (!token) {
  //     alert("Please login first");
  //     return;
  //   }

  //   try {
  //     await addToCart(product.id, 1);
  //     alert("Product added to cart");
  //   } catch (error) {
  //     alert(error.response?.data?.message || "Failed to add product");
  //   }
  // };
  const handleAddToCart = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    toast.error("Please login to add products");
    return;
  }

  try {
    await addToCart(product.id, 1);

    toast.success(`${product.name} added to cart`, {
      icon: "✓",
    });
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to add product");
  }
};

  const imageUrl = product.images?.[0];

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`}>
        <img src={imageUrl} alt={product.name} className="product-image" />
      </Link>

      <div className="product-info">
        <p className="product-category">{product.category}</p>

        <Link to={`/products/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        <p className="product-brand">{product.brand}</p>

        <div className="price-row">
          <span className="discount-price">₹{product.discount_price}</span>
          <span className="actual-price">₹{product.price}</span>
        </div>

        <p className="rating">⭐ {product.rating}</p>

        <button onClick={handleAddToCart} className="primary-button">
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
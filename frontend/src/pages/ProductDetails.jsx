import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/products/${id}`);
      setProduct(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  // const handleAddToCart = async () => {
  //   const token = localStorage.getItem("token");

  //   if (!token) {
  //     alert("Please login first");
  //     return;
  //   }

  //   try {
  //     await addToCart(product.id, quantity);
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

  if (!product) {
    return <p className="empty-text">Loading product...</p>;
  }

  return (
    <div className="product-details">
      <div className="details-image-box">
        <img src={product.images?.[0]} alt={product.name} />
      </div>

      <div className="details-info">
        <p className="product-category">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="product-brand">{product.brand}</p>

        <p className="details-description">{product.description}</p>

        <div className="price-row">
          <span className="discount-price">₹{product.discount_price}</span>
          <span className="actual-price">₹{product.price}</span>
        </div>

        <p className="rating">⭐ {product.rating}</p>
        <p>Available stock: {product.stock}</p>

        <div className="quantity-row details-quantity">
          <button onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
            -
          </button>

          <span>{quantity}</span>

          <button onClick={() => setQuantity((value) => value + 1)}>+</button>
        </div>

        <button onClick={handleAddToCart} className="primary-button">
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductDetails;
import { useEffect, useState } from "react";
import api from "../api/axios";

const AdminProducts = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    category_id: "",
    brand_id: "",
    name: "",
    description: "",
    price: "",
    discount_price: "",
    stock: "",
    rating: "",
    image_url: "",
  });

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (error) {
      alert("Failed to load categories");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const addProduct = async (e) => {
    e.preventDefault();

    try {
      await api.post("/products", {
        ...form,
        category_id: Number(form.category_id),
        brand_id: Number(form.brand_id),
        price: Number(form.price),
        discount_price: form.discount_price
          ? Number(form.discount_price)
          : null,
        stock: Number(form.stock),
        rating: form.rating ? Number(form.rating) : 0,
      });

      alert("Product added successfully");

      setForm({
        category_id: "",
        brand_id: "",
        name: "",
        description: "",
        price: "",
        discount_price: "",
        stock: "",
        rating: "",
        image_url: "",
      });
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add product");
    }
  };

  return (
    <div>
      <h1>Admin Products</h1>

      <form onSubmit={addProduct} className="admin-form">
        <h2>Add New Product</h2>

        <select
          name="category_id"
          value={form.category_id}
          onChange={handleChange}
        >
          <option value="">Select category</option>
          {categories.map((category) => (
            <option value={category.id} key={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <input
          name="brand_id"
          placeholder="Brand ID"
          value={form.brand_id}
          onChange={handleChange}
        />

        <input
          name="name"
          placeholder="Product name"
          value={form.name}
          onChange={handleChange}
        />

        <textarea
          name="description"
          placeholder="Product description"
          value={form.description}
          onChange={handleChange}
        />

        <div className="form-row">
          <input
            name="price"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
          />

          <input
            name="discount_price"
            placeholder="Discount price"
            value={form.discount_price}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <input
            name="stock"
            placeholder="Stock"
            value={form.stock}
            onChange={handleChange}
          />

          <input
            name="rating"
            placeholder="Rating"
            value={form.rating}
            onChange={handleChange}
          />
        </div>

        <input
          name="image_url"
          placeholder="Image URL"
          value={form.image_url}
          onChange={handleChange}
        />

        <button className="primary-button">Add Product</button>
      </form>
    </div>
  );
};

export default AdminProducts;
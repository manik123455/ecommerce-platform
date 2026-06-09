const pool = require("../config/db");

const getAllProducts = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.id,
        p.name,
        p.description,
        p.price,
        p.discount_price,
        p.stock,
        p.rating,
        c.name AS category,
        b.name AS brand,
        COALESCE(
          json_agg(pi.image_url) FILTER (WHERE pi.image_url IS NOT NULL),
          '[]'
        ) AS images
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN product_images pi ON p.id = pi.product_id
      GROUP BY p.id, c.name, b.name
      ORDER BY p.id ASC
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT
        p.id,
        p.name,
        p.description,
        p.price,
        p.discount_price,
        p.stock,
        p.rating,
        c.name AS category,
        b.name AS brand,
        COALESCE(
          json_agg(pi.image_url) FILTER (WHERE pi.image_url IS NOT NULL),
          '[]'
        ) AS images
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN product_images pi ON p.id = pi.product_id
      WHERE p.id = $1
      GROUP BY p.id, c.name, b.name
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch product",
      error: error.message,
    });
  }
};
const addProduct = async (req, res) => {
  try {
    const {
      category_id,
      brand_id,
      name,
      description,
      price,
      discount_price,
      stock,
      rating,
      image_url,
    } = req.body;

    if (!category_id || !brand_id || !name || !price) {
      return res.status(400).json({
        message: "Category, brand, name, and price are required",
      });
    }

    const productResult = await pool.query(
      `
      INSERT INTO products
      (
        category_id,
        brand_id,
        name,
        description,
        price,
        discount_price,
        stock,
        rating
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
      `,
      [
        category_id,
        brand_id,
        name,
        description || null,
        price,
        discount_price || null,
        stock || 0,
        rating || 0,
      ]
    );

    const product = productResult.rows[0];

    if (image_url) {
      await pool.query(
        `
        INSERT INTO product_images (product_id, image_url)
        VALUES ($1, $2)
        `,
        [product.id, image_url]
      );
    }

    res.status(201).json({
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add product",
      error: error.message,
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  addProduct,
};
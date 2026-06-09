const pool = require("../config/db");

const getMyAddresses = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `
      SELECT *
      FROM addresses
      WHERE user_id = $1
      ORDER BY is_default DESC, id DESC
      `,
      [userId]
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch addresses",
      error: error.message,
    });
  }
};

const addAddress = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      full_name,
      phone,
      address_line1,
      address_line2,
      city,
      state,
      postal_code,
      country,
      is_default,
    } = req.body;

    if (!full_name || !phone || !address_line1 || !city || !state || !postal_code) {
      return res.status(400).json({
        message: "Please fill all required address fields",
      });
    }

    if (is_default) {
      await pool.query(
        "UPDATE addresses SET is_default = false WHERE user_id = $1",
        [userId]
      );
    }

    const result = await pool.query(
      `
      INSERT INTO addresses
      (
        user_id,
        full_name,
        phone,
        address_line1,
        address_line2,
        city,
        state,
        postal_code,
        country,
        is_default
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
      `,
      [
        userId,
        full_name,
        phone,
        address_line1,
        address_line2 || null,
        city,
        state,
        postal_code,
        country || "India",
        is_default || false,
      ]
    );

    res.status(201).json({
      message: "Address added successfully",
      address: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add address",
      error: error.message,
    });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const result = await pool.query(
      `
      DELETE FROM addresses
      WHERE id = $1 AND user_id = $2
      RETURNING *
      `,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    res.json({
      message: "Address deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete address",
      error: error.message,
    });
  }
};

module.exports = {
  getMyAddresses,
  addAddress,
  deleteAddress,
};
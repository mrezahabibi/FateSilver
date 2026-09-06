import { query } from "../config/db.js";
import { AppError } from "../middleware/errorHandler.js";

export async function submitContactRequest(req, res, next) {
  try {
    const {
      name,
      mobile,
      email,
      subject,
      message,
      productId,
    } = req.body;

    if (productId) {
      const productResult = await query(
        `
          SELECT id
          FROM products
          WHERE id = $1
            AND is_active = true
          LIMIT 1
        `,
        [productId]
      );

      if (productResult.rows.length === 0) {
        throw new AppError(
          "محصول انتخاب‌شده معتبر نیست.",
          400,
          "INVALID_PRODUCT"
        );
      }
    }

    const result = await query(
      `
        INSERT INTO contact_requests (
          name,
          mobile,
          email,
          subject,
          message,
          product_id
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
          id,
          name,
          mobile,
          email,
          subject,
          message,
          product_id,
          status,
          created_at
      `,
      [
        name,
        mobile,
        email || null,
        subject || null,
        message,
        productId || null,
      ]
    );

    res.status(201).json({
      message: "درخواست شما با موفقیت ثبت شد.",
      item: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
}

import { query, withTransaction } from "../config/db.js";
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

    const normalizedName = name.trim();
    const normalizedMobile = mobile.trim();
    const normalizedEmail = email?.trim() || null;
    const normalizedSubject = subject?.trim() || null;
    const normalizedMessage = message.trim();

    const result = await withTransaction(async (client) => {
      const customerResult = await client.query(
        `
          INSERT INTO customers (
            name,
            mobile,
            email
          )
          VALUES ($1, $2, $3)
          ON CONFLICT (mobile)
          DO UPDATE SET
            name = EXCLUDED.name,
            email = COALESCE(EXCLUDED.email, customers.email),
            updated_at = now()
          RETURNING
            id,
            name,
            mobile,
            email
        `,
        [
          normalizedName,
          normalizedMobile,
          normalizedEmail,
        ]
      );

      const customer = customerResult.rows[0];

      const requestResult = await client.query(
        `
          INSERT INTO contact_requests (
            customer_id,
            name,
            mobile,
            email,
            subject,
            message,
            product_id
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING
            id,
            customer_id,
            name,
            mobile,
            email,
            subject,
            message,
            product_id,
            status,
            created_at,
            updated_at
        `,
        [
          customer.id,
          normalizedName,
          normalizedMobile,
          normalizedEmail,
          normalizedSubject,
          normalizedMessage,
          productId || null,
        ]
      );

      return {
        customer,
        request: requestResult.rows[0],
      };
    });

    res.status(201).json({
      message: "درخواست شما با موفقیت ثبت شد.",
      customer: result.customer,
      item: result.request,
    });
  } catch (err) {
    next(err);
  }
}

import * as productsService from '../../services/products.service.js';
import { AppError } from '../../middleware/errorHandler.js';

export async function listProducts(req, res, next) {
  try {
    const items = await productsService.listAdminProducts();
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req, res, next) {
  try {
    const item = await productsService.getAdminProduct(req.params.id);

    if (!item) {
      throw new AppError(
        'محصول موردنظر پیدا نشد.',
        404,
        'PRODUCT_NOT_FOUND'
      );
    }

    res.json({ item });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const item = await productsService.createProduct(
      req.body,
      req.admin?.id ?? req.user?.id ?? null
    );

    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const item = await productsService.updateProduct(
      req.params.id,
      req.body
    );

    if (!item) {
      throw new AppError(
        'محصول موردنظر پیدا نشد.',
        404,
        'PRODUCT_NOT_FOUND'
      );
    }

    res.json({ item });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const deleted = await productsService.deleteProduct(req.params.id);

    if (!deleted) {
      throw new AppError(
        'محصول موردنظر پیدا نشد.',
        404,
        'PRODUCT_NOT_FOUND'
      );
    }

    res.json({
      success: true,
      id: deleted.id,
    });
  } catch (err) {
    next(err);
  }
}

export async function setActive(req, res, next) {
  try {
    const item = await productsService.setProductActive(
      req.params.id,
      req.body.is_active
    );

    if (!item) {
      throw new AppError(
        'محصول موردنظر پیدا نشد.',
        404,
        'PRODUCT_NOT_FOUND'
      );
    }

    res.json({ item });
  } catch (err) {
    next(err);
  }
}

export async function setPublished(req, res, next) {
  try {
    const item = await productsService.setProductPublished(
      req.params.id,
      req.body.is_published
    );

    if (!item) {
      throw new AppError(
        'محصول موردنظر پیدا نشد.',
        404,
        'PRODUCT_NOT_FOUND'
      );
    }

    res.json({ item });
  } catch (err) {
    next(err);
  }
}

export async function setSchedule(req, res, next) {
  try {
    const item = await productsService.setProductSchedule(
      req.params.id,
      req.body.schedule_start_at,
      req.body.schedule_end_at
    );

    if (!item) {
      throw new AppError(
        'محصول موردنظر پیدا نشد.',
        404,
        'PRODUCT_NOT_FOUND'
      );
    }

    res.json({ item });
  } catch (err) {
    next(err);
  }
}

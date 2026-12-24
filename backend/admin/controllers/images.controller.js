import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const productsDir = path.resolve(__dirname, "../../uploads/products");
const newsDir = path.resolve(__dirname, "../../uploads/news");

fs.mkdirSync(productsDir, { recursive: true });
fs.mkdirSync(newsDir, { recursive: true });

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const extensionByMimeType = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function createStorage(directory) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, directory);
    },

    filename: (_req, file, cb) => {
      const extension = extensionByMimeType[file.mimetype];

      if (!extension) {
        cb(new Error("فرمت تصویر مجاز نیست."));
        return;
      }

      cb(null, `${uuidv4()}${extension}`);
    },
  });
}

function imageFilter(_req, file, cb) {
  if (!allowedMimeTypes.has(file.mimetype)) {
    cb(
      new Error(
        "فرمت تصویر مجاز نیست. فقط JPG، PNG و WebP قابل قبول هستند.",
      ),
    );
    return;
  }

  cb(null, true);
}

export const uploadProductImage = multer({
  storage: createStorage(productsDir),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: imageFilter,
});

export const uploadNewsImage = multer({
  storage: createStorage(newsDir),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: imageFilter,
});

export async function uploadImage(req, res) {
  if (!req.file) {
    return res.status(400).json({
      error: {
        code: "IMAGE_REQUIRED",
        message: "لطفاً یک تصویر انتخاب کنید.",
      },
    });
  }

  const imageUrl = `${req.protocol}://${req.get("host")}/uploads/products/${req.file.filename}`;

  return res.status(201).json({
    item: {
      filename: req.file.filename,
      original_name: req.file.originalname,
      mime_type: req.file.mimetype,
      size: req.file.size,
      image_url: imageUrl,
    },
  });
}

export async function uploadNewsImageFile(req, res) {
  if (!req.file) {
    return res.status(400).json({
      error: {
        code: "IMAGE_REQUIRED",
        message: "لطفاً یک تصویر انتخاب کنید.",
      },
    });
  }

  const imageUrl = `${req.protocol}://${req.get("host")}/uploads/news/${req.file.filename}`;

  return res.status(201).json({
    item: {
      filename: req.file.filename,
      original_name: req.file.originalname,
      mime_type: req.file.mimetype,
      size: req.file.size,
      image_url: imageUrl,
    },
  });
}

export async function listImages(_req, res) {
  const files = await fs.promises.readdir(productsDir);

  const items = files.map((filename) => ({
    filename,
    image_url: `${_req.protocol}://${_req.get("host")}/uploads/products/${filename}`,
  }));

  return res.json({ items });
}

export async function deleteImage(req, res) {
  const { id } = req.params;

  const safeFilename = path.basename(id);

  if (!safeFilename || safeFilename !== id) {
    return res.status(400).json({
      error: {
        code: "INVALID_IMAGE_ID",
        message: "شناسه تصویر نامعتبر است.",
      },
    });
  }

  const filePath = path.join(productsDir, safeFilename);

  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({
        error: {
          code: "IMAGE_NOT_FOUND",
          message: "تصویر پیدا نشد.",
        },
      });
    }

    throw error;
  }

  return res.json({
    success: true,
    id: safeFilename,
  });
}

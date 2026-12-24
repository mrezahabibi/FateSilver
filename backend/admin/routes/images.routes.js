import { Router } from "express";
import {
  uploadImage,
  listImages,
  deleteImage,
  uploadProductImage,
  uploadNewsImage,
  uploadNewsImageFile,
} from "../controllers/images.controller.js";

const router = Router();

router.get("/", listImages);

router.post(
  "/",
  uploadProductImage.single("image"),
  uploadImage,
);

router.post(
  "/news",
  uploadNewsImage.single("image"),
  uploadNewsImageFile,
);

router.delete("/:id", deleteImage);

export default router;

import { Router } from "express";
import { getPagesReport } from "../controllers/pagesReport.controller.js";

const router = Router();

router.get("/", getPagesReport);

export default router;

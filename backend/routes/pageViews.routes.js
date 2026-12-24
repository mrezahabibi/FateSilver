import { Router } from "express";
import { recordPageView } from "../controllers/pageViews.controller.js";

const router = Router();

router.post("/", recordPageView);

export default router;

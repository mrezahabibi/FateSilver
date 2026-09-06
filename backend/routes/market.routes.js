import { Router } from "express";
import { getMarketPrices } from "../controllers/market.controller.js";

const router = Router();

router.get("/", getMarketPrices);

export default router;
import { Router } from "express";
import {
  listCustomers,
  getCustomer,
} from "../../controllers/adminCustomer.controller.js";
import {
  exportCustomers,
} from "../../controllers/adminCustomerExport.controller.js";

const router = Router();

router.get("/", listCustomers);
router.get("/export", exportCustomers);
router.get("/:id", getCustomer);

export default router;

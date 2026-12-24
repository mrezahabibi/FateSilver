import { Router } from "express";
import {
  listContactRequests,
  getContactRequest,
  updateContactRequestStatus,
  deleteContactRequest,
} from "../controllers/adminContact.controller.js";

const router = Router();

router.get("/", listContactRequests);
router.get("/:id", getContactRequest);
router.put("/:id/status", updateContactRequestStatus);
router.delete("/:id", deleteContactRequest);

export default router;

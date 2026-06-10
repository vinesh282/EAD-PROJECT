import express from "express";
import {
  getCurrencies,
  getExchangeRates,
  updateCurrency,
} from "../controllers/currency.controller.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.get("/list", getCurrencies);
router.get("/rates", getExchangeRates);
router.put("/update", protect, updateCurrency);

export default router;

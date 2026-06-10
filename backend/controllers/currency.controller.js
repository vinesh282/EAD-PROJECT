import User from "../models/User.js";
import { SUPPORTED_CURRENCIES, EXCHANGE_RATES } from "../utils/currencyRates.js";

/**
 * @desc    Get list of supported currencies
 * @route   GET /api/currency/list
 * @access  Public
 */
export const getCurrencies = (req, res) => {
  res.status(200).json({ currencies: SUPPORTED_CURRENCIES });
};

/**
 * @desc    Get current exchange rates
 * @route   GET /api/currency/rates
 * @access  Public
 */
export const getExchangeRates = (req, res) => {
  res.status(200).json({ rates: EXCHANGE_RATES, lastUpdated: new Date() });
};

/**
 * @desc    Update user's preferred currency
 * @route   PUT /api/currency/update
 * @access  Private
 */
export const updateCurrency = async (req, res) => {
  try {
    const { currency } = req.body;

    if (!currency) {
      return res.status(400).json({ message: "Currency code is required" });
    }

    const isValid = SUPPORTED_CURRENCIES.some((c) => c.code === currency);
    if (!isValid) {
      return res.status(400).json({ message: "Invalid currency code" });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { currency },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "Currency updated", currency: user.currency });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

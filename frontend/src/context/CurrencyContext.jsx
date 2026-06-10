import { createContext, useContext, useState, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const CurrencyContext = createContext(null);

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
};

export const CurrencyProvider = ({ children }) => {
  const { user } = useAuth();
  
  const [userCurrency, setUserCurrency] = useState("PKR");
  const [currencies, setCurrencies] = useState([]);
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);

  // Sync user currency from AuthContext when user changes
  useEffect(() => {
    if (user && user.currency) {
      setUserCurrency(user.currency);
    }
  }, [user]);

  // Fetch supported currencies and exchange rates on mount
  useEffect(() => {
    const fetchCurrencyData = async () => {
      try {
        const [listRes, ratesRes] = await Promise.all([
          axiosInstance.get("/api/currency/list"),
          axiosInstance.get("/api/currency/rates"),
        ]);
        setCurrencies(listRes.data.currencies || []);
        setRates(ratesRes.data.rates || {});
      } catch (error) {
        console.error("Failed to load currency data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCurrencyData();
  }, []);

  const changeCurrency = async (code) => {
    try {
      await axiosInstance.put("/api/currency/update", { currency: code });
      setUserCurrency(code);
      toast.success("Currency updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update currency");
      throw error;
    }
  };

  const convert = (amount, fromCurrency = "PKR") => {
    if (!amount) return 0;
    if (fromCurrency === userCurrency) return amount;
    if (rates && Object.keys(rates).length > 0) {
      const fromRate = rates[fromCurrency] || 1;
      const toRate = rates[userCurrency] || 1;
      return (amount / fromRate) * toRate;
    }
    return amount;
  };

  /**
   * Convert amount from given currency to the user's preferred currency
   * and format it with the appropriate symbol.
   */
  const formatAmount = (amount, fromCurrency = "PKR") => {
    const convertedAmount = convert(amount, fromCurrency);

    // Find the symbol for user's preferred currency
    const currencyObj = currencies.find((c) => c.code === userCurrency);
    const symbol = currencyObj ? currencyObj.symbol : userCurrency;

    // Formatting rules
    const formattedNum = new Intl.NumberFormat("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(convertedAmount);

    return `${symbol} ${formattedNum}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        userCurrency,
        currencies,
        rates,
        loading,
        changeCurrency,
        formatAmount,
        convert,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export default CurrencyContext;

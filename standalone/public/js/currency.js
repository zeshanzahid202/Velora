import { CONFIG } from "./config.js";

let currentCurrency = localStorage.getItem("velora_currency") || "USD";
if (!CONFIG.CURRENCIES[currentCurrency]) currentCurrency = "USD";

export function getCurrency() {
  return currentCurrency;
}

export function setCurrency(code) {
  if (!CONFIG.CURRENCIES[code]) return;
  currentCurrency = code;
  localStorage.setItem("velora_currency", code);
  document.querySelectorAll("#currencySelect, #mobileCurrencySelect").forEach(sel => {
    sel.value = code;
  });
}

export function formatPrice(usdAmount, code = currentCurrency) {
  const cfg = CONFIG.CURRENCIES[code] || CONFIG.CURRENCIES.USD;
  const converted = Number(usdAmount || 0) * cfg.rate;
  const formatted = converted.toLocaleString("en-US", {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals
  });
  return `${cfg.symbol}${formatted}`;
}

/* - Componentes - */

export { Footer } from "./components/Footer";
export { Header } from "./components/Header";
export { MainContent } from "./components/MainContent";
export { NewUserModal } from "./components/NewUserModal";
export { Pagination } from "./components/Pagination";

/* - Context - */

export { ThemeContext } from "./context/ThemeContext";
export { ToastProvider, useToast } from "./context/ToastContext";

/* - Hooks - */

export { useThemeContext } from "./hooks/useThemeContext";

/* - Pages - */

export { Missing } from "./pages/Missing";
export { PrivacyPolicy } from "./pages/PrivacyPolicy";
export { TermsOfUse } from "./pages/TermsOfUse";

/* - Utils - */

export {
  formatTodayString,
  parseTransactionDate,
  calculatePeriod,
} from "./utils/date";
export { masks } from "./utils/masks";
export { regex } from "./utils/regex";
export { type Theme } from "./utils/theme";

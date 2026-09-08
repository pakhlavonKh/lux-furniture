import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import { LogIn, UserPlus, ShoppingBag, ArrowLeft, X } from "lucide-react";

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  redirectUrl?: string;
}

export function AuthPromptModal({
  isOpen,
  onClose,
  redirectUrl = "/checkout",
}: AuthPromptModalProps) {
  const navigate = useNavigate();
  const { language } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const titles: Record<string, string> = {
    en: "Sign in to Complete Checkout",
    ru: "Войдите для оформления заказа",
    uz: "Buyurtmani yakunlash uchun tizimga kiring",
  };

  const descriptions: Record<string, string> = {
    en: "Please log in to your account or create a new one to complete your purchase and track your order.",
    ru: "Пожалуйста, войдите в свой аккаунт или зарегистрируйтесь, чтобы завершить покупку и отслеживать заказ.",
    uz: "Xaridni yakunlash va buyurtmani kuzatish uchun profilingizga kiring yoki yangi akkaunt yarating.",
  };

  const loginLabels: Record<string, string> = {
    en: "Log In to Continue",
    ru: "Войти в аккаунт",
    uz: "Tizimga kirish",
  };

  const signupLabels: Record<string, string> = {
    en: "Create an Account",
    ru: "Создать новый аккаунт",
    uz: "Yangi akkaunt yaratish",
  };

  const backLabels: Record<string, string> = {
    en: "Back to Basket",
    ru: "Вернуться в корзину",
    uz: "Savatga qaytish",
  };

  const title = titles[language] || titles.en;
  const description = descriptions[language] || descriptions.en;
  const loginLabel = loginLabels[language] || loginLabels.en;
  const signupLabel = signupLabels[language] || signupLabels.en;
  const backLabel = backLabels[language] || backLabels.en;

  const handleLogin = () => {
    onClose();
    navigate(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
  };

  const handleSignup = () => {
    onClose();
    navigate(`/signup?redirect=${encodeURIComponent(redirectUrl)}`);
  };

  return createPortal(
    <div
      className="auth-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="auth-modal-container">
        <button
          type="button"
          onClick={onClose}
          className="auth-modal-close-btn"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="auth-modal-icon-wrap">
          <ShoppingBag className="w-7 h-7" />
        </div>

        <h2 id="auth-modal-title" className="auth-modal-title">
          {title}
        </h2>

        <p className="auth-modal-desc">
          {description}
        </p>

        <div className="auth-modal-actions">
          <button
            type="button"
            onClick={handleLogin}
            className="auth-modal-btn-primary"
          >
            <LogIn className="w-4 h-4" />
            <span>{loginLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleSignup}
            className="auth-modal-btn-secondary"
          >
            <UserPlus className="w-4 h-4" />
            <span>{signupLabel}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="auth-modal-back-btn"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

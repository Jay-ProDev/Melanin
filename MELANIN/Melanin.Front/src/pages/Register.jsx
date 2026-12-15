import { useState } from "react";
import { useSetAtom } from "jotai";
import { useNavigate, useSearchParams, Link } from "react-router";
import { tokenAtom, getMemberIdFromToken } from "../store";
import { authRegister, authLogin } from "../services/memberService";
import {
  addToCart,
  clearLocalCart,
  getLocalCart,
} from "../services/cartItemService";

export default function Register() {
  const navigate = useNavigate();
  const setToken = useSetAtom(tokenAtom);
  const [searchParams] = useSearchParams();
  // Page demandée avant l'inscription (ex. /checkout), null sinon
  const redirect = searchParams.get("redirect");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [password, setPassword] = useState("");

  const rules = [
    { label: "8 caractères minimum", valid: password.length >= 8 },
    { label: "Une lettre majuscule", valid: /[A-Z]/.test(password) },
    { label: "Une lettre minuscule", valid: /[a-z]/.test(password) },
    { label: "Un chiffre", valid: /[0-9]/.test(password) },
    { label: "Un caractère spécial", valid: /[^A-Za-z0-9]/.test(password) },
  ];

    const registerAction = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(e.target);

    const result = await authRegister(
      formData.get("firstName"),
      formData.get("lastName"),
      formData.get("email"),
      formData.get("password"),
    );

    if (result.success) {
      // Compte créé : connexion automatique avec les mêmes identifiants
      const login = await authLogin(
        formData.get("email"),
        formData.get("password"),
      );

      if (login.success) {
        // Même chose que dans Login : token + panier local envoyé au compte
        const localCart = getLocalCart();
        setToken(login.data.token);
        if (localCart.length > 0) {
          const memberId = getMemberIdFromToken(login.data.token);
          for (const item of localCart) {
            await addToCart(memberId, item.productId, item.quantity);
          }
          clearLocalCart();
        }
        navigate(redirect || "/");
      } else {
        // Rare : compte créé mais connexion ratée → page de connexion
        navigate(redirect ? `/login?redirect=${redirect}` : "/login");
      }
    } else {
      setError(result.error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-28 px-8">
      <h1
        className="font-serif text-[32px] mb-2
                text-brown-dark dark:text-white"
      >
        Inscription
      </h1>
      <p
        className="text-[13px] mb-8
                text-brown-light dark:text-[#777]"
      >
        Rejoignez l'univers Melanin
      </p>

      {error && <p className="text-[13px] mb-4 text-red-500">{error}</p>}

      <form
        onSubmit={registerAction}
        className="flex flex-col gap-4 w-full max-w-[440px]"
      >
        <div className="flex gap-4">
          <div className="flex flex-col gap-1 flex-1 min-w-0">
            <label
              htmlFor="reg-firstName"
              className="text-[11px] tracking-[2px]
                                text-brown-light dark:text-[#999]"
            >
              PRÉNOM
            </label>
            <input
              id="reg-firstName"
              type="text"
              name="firstName"
              className="px-4 py-3 text-[14px] border outline-none
                                bg-white border-beige-dark text-brown-dark
                                focus:border-gold
                                dark:bg-[#111] dark:border-[#2A2A2A] dark:text-white
                                dark:focus:border-rose-gold"
            />
          </div>
          <div className="flex flex-col gap-1 flex-1 min-w-0">  
            <label
              htmlFor="reg-lastName"
              className="text-[11px] tracking-[2px]
                                text-brown-light dark:text-[#999]"
            >
              NOM
            </label>
            <input
              id="reg-lastName"
              type="text"
              name="lastName"
              className="px-4 py-3 text-[14px] border outline-none
                                bg-white border-beige-dark text-brown-dark
                                focus:border-gold
                                dark:bg-[#111] dark:border-[#2A2A2A] dark:text-white
                                dark:focus:border-rose-gold"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="reg-email"
            className="text-[11px] tracking-[2px]
                            text-brown-light dark:text-[#999]"
          >
            EMAIL
          </label>
          <input
            id="reg-email"
            type="email"
            name="email"
            className="px-4 py-3 text-[14px] border outline-none
                            bg-white border-beige-dark text-brown-dark
                            focus:border-gold
                            dark:bg-[#111] dark:border-[#2A2A2A] dark:text-white
                            dark:focus:border-rose-gold"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="reg-pwd"
            className="text-[11px] tracking-[2px]
                            text-brown-light dark:text-[#999]"
          >
            MOT DE PASSE
          </label>
          <input
            id="reg-pwd"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-4 py-3 text-[14px] border outline-none
                            bg-white border-beige-dark text-brown-dark
                            focus:border-gold
                            dark:bg-[#111] dark:border-[#2A2A2A] dark:text-white
                            dark:focus:border-rose-gold"
          />
          {password.length > 0 && (
            <div className="flex flex-col gap-1 mt-1">
              {rules.map((rule) => (
                <p
                  key={rule.label}
                  className={`text-[12px] ${
                    rule.valid
                      ? "text-green-500"
                      : "text-brown-light dark:text-[#666]"
                  }`}
                >
                  {rule.valid ? "✓" : "○"} {rule.label}
                </p>
              ))}
            </div>
          )}  
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 py-3 text-[12px] tracking-[2px] cursor-pointer font-medium 
                        text-beige bg-brown hover:bg-brown-dark
                        dark:text-[#0A0A0A] dark:bg-rose-gold dark:hover:bg-rose-gold-dark
                        disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "INSCRIPTION EN COURS..." : "S'INSCRIRE"}
        </button>
      </form>
            {/* Lien vers la connexion (garde la page demandée) */}
      <p className="mt-8 text-[13px] text-brown-light dark:text-[#777]">
        Déjà un compte ?{" "}
        <Link
          to={redirect ? `/login?redirect=${redirect}` : "/login"}
          className="font-medium underline underline-offset-4
                    text-gold dark:text-rose-gold"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}

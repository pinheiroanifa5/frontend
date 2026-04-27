"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Mail,
  Lock,
  PlayCircle,
  Loader2,
  ChevronRight,
} from "lucide-react";
import { getUser, setUser, clearUser } from "@/lib/auth";
import { loginOdoo, getMe, odooUserToAppUser } from "@/lib/api";
import content from "../../content/login.json";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getUser()) {
      router.replace("/dashboard");
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Autentica no Odoo (define cookie de sessão automaticamente)
      await loginOdoo(email.trim(), password);

      // Obtém dados do utilizador a partir do Odoo
      const odooUser = await getMe();
      setUser(odooUserToAppUser(odooUser));

      toast.success("Autenticado com sucesso.", {
        description: "Bem-vindo ao Portal do Perito.",
      });
      router.push("/dashboard");
    } catch (err) {
      clearUser();
      const message = err instanceof Error ? err.message : "Erro de autenticação";
      toast.error("Não foi possível autenticar.", { description: message });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoMode = () => {
    setLoading(true);
    setTimeout(() => {
      setUser({
        email: "demo.perito@impar.cv",
        role: "perito",
        nome: "Perito Demonstração",
      });
      toast.success("Modo demonstração ativado.");
      router.push("/dashboard");
    }, 800);
  };

  return (
    <div className="min-h-screen w-full flex bg-white font-sans overflow-hidden">
      {/* Left - Branding */}
      <div className="hidden lg:flex lg:w-[55%] xl:w-[60%] bg-[#D32F2F] relative flex-col justify-between shadow-2xl z-10">
        <div className="absolute inset-0 bg-[#D32F2F]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1566206085505-2e0904c3e547?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXIlMjBlbmdpbmUlMjByZXBhaXJ8ZW58MXx8fHwxNzczODIzMjE3fDA&ixlib=rb-4.1.0&q=80&w=2000"
            alt="Mecânica Automóvel"
            className="w-full h-full object-cover mix-blend-multiply opacity-50 grayscale-[15%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#B71C1C] via-[#D32F2F]/40 to-transparent opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#D32F2F]/90 via-[#D32F2F]/30 to-transparent" />
        </div>

        <div className="relative z-10 p-10 xl:p-14 w-full">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-5"
          >
            <Image
              src="/images/logo-white.png"
              alt="IMPAR Seguros"
              width={200}
              height={40}
              className="h-10 xl:h-12 w-auto drop-shadow-md"
            />
            <div className="h-8 w-px bg-white/40" />
            <span className="text-sm xl:text-base font-semibold tracking-widest uppercase text-white drop-shadow-sm">
              {content.brandTagline}
            </span>
          </motion.div>
        </div>

        <div className="relative z-10 p-10 xl:p-14 w-full max-w-3xl">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h1 className="text-5xl xl:text-[4rem] font-bold text-white mb-6 leading-[1.1] tracking-tight drop-shadow-md">
              {content.heroTitle}
            </h1>
            <p className="text-lg xl:text-xl text-white/90 font-light mb-10 max-w-xl leading-relaxed drop-shadow-sm">
              {content.heroDescription}
            </p>
          </motion.div>
        </div>

        <div className="relative z-10 p-10 xl:p-14 w-full">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-sm text-white/70 font-medium"
          >
            &copy; {new Date().getFullYear()} {content.footer}
          </motion.div>
        </div>
      </div>

      {/* Right - Login form */}
      <div className="flex-1 lg:w-[45%] xl:w-[40%] flex flex-col justify-center items-center bg-gray-50/30 p-6 sm:p-12 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="w-full max-w-[420px] bg-white p-8 sm:p-10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100"
        >
          {/* Mobile logo */}
          <div className="lg:hidden mb-10 text-center">
            <Image
              src="/images/logo-red.png"
              alt="IMPAR"
              width={160}
              height={40}
              className="h-10 w-auto mx-auto mb-5"
            />
            <div className="inline-block px-4 py-1.5 bg-red-50 text-[#D32F2F] rounded-full text-xs font-bold tracking-widest uppercase mb-2">
              Peritagem Auto
            </div>
          </div>

          <div className="text-center lg:text-left mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight mb-2">
              {content.formTitle}
            </h2>
            <p className="text-gray-500 text-sm sm:text-base">
              {content.formSubtitle}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                {content.emailLabel}
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#D32F2F] transition-colors" />
                <Input
                  id="email"
                  type="text"
                  placeholder={content.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-11 h-12 text-base bg-gray-50/50 border-gray-200 focus:bg-white focus:border-[#D32F2F] focus:ring-1 focus:ring-[#D32F2F] transition-all rounded-xl shadow-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                  {content.passwordLabel}
                </label>
                <button
                  type="button"
                  onClick={() => toast.info("Contacte a equipa de TI para repor a sua palavra-passe.")}
                  className="text-sm font-medium text-[#D32F2F] hover:text-[#B71C1C] transition-colors"
                >
                  {content.forgotPassword}
                </button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#D32F2F] transition-colors" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-11 h-12 text-base bg-gray-50/50 border-gray-200 focus:bg-white focus:border-[#D32F2F] focus:ring-1 focus:ring-[#D32F2F] transition-all rounded-xl shadow-sm"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-6 bg-[#D32F2F] hover:bg-[#B71C1C] active:bg-[#9A1717] text-white font-medium text-base rounded-xl shadow-md hover:shadow-lg transition-all duration-200 group"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />A autenticar...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  {content.submitButton}
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-400 uppercase tracking-widest text-xs font-semibold">
                Ou
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDemoMode}
            className="w-full h-12 bg-white border border-gray-200 hover:border-[#D32F2F] hover:text-[#D32F2F] hover:bg-red-50/30 text-gray-600 font-medium text-base rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-2 group"
          >
            <PlayCircle className="w-5 h-5 text-gray-400 group-hover:text-[#D32F2F] transition-colors" />
            {content.demoButton}
          </button>
        </motion.div>
      </div>
    </div>
  );
}

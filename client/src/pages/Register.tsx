import { trpc } from "@/lib/trpc";
import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

interface PasswordStrength {
  score: number; // 0-4
  label: string;
  color: string;
  requirements: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

function validatePasswordStrength(password: string): PasswordStrength {
  const requirements = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  };

  const metRequirements = Object.values(requirements).filter(Boolean).length;
  let score = 0;
  let label = "Muito fraca";
  let color = "text-red-500";

  if (metRequirements >= 5) {
    score = 4;
    label = "Muito forte";
    color = "text-green-500";
  } else if (metRequirements >= 4) {
    score = 3;
    label = "Forte";
    color = "text-emerald-500";
  } else if (metRequirements >= 3) {
    score = 2;
    label = "Média";
    color = "text-yellow-500";
  } else if (metRequirements >= 2) {
    score = 1;
    label = "Fraca";
    color = "text-orange-500";
  }

  return { score, label, color, requirements };
}

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export default function Register() {
  const [, setLocation] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);
  const utils = trpc.useUtils();

  const passwordStrength = useMemo(() => validatePasswordStrength(password), [password]);
  const isEmailValid = useMemo(() => email === "" || validateEmail(email), [email]);
  const passwordsMatch = password === confirm && password !== "";
  const isNameValid = name.trim().length >= 2;

  const canSubmit =
    isNameValid &&
    isEmailValid &&
    email !== "" &&
    passwordStrength.score >= 3 &&
    passwordsMatch;

  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: () => {
      utils.auth.me.invalidate();
      toast.success("Conta criada com sucesso!");
      setLocation("/dashboard");
    },
    onError: (err) => {
      if (err.message.includes("já existe")) {
        toast.error("Este e-mail já está registrado. Tente fazer login.");
      } else {
        toast.error(err.message || "Erro ao criar conta.");
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validações finais
    if (!isNameValid) {
      toast.error("Nome deve ter pelo menos 2 caracteres.");
      return;
    }
    if (!isEmailValid || email === "") {
      toast.error("E-mail inválido.");
      return;
    }
    if (passwordStrength.score < 3) {
      toast.error("Senha deve ser forte (mínimo 8 caracteres com maiúsculas, minúsculas, números e símbolos).");
      return;
    }
    if (!passwordsMatch) {
      toast.error("As senhas não coincidem.");
      return;
    }

    registerMutation.mutate({ name, email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <img
            src="/manus-storage/controllfy-logo_adabf95c.png"
            alt="Controllfy"
            className="h-16 object-contain mb-2"
          />
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-foreground mb-1">Criar conta</h1>
          <p className="text-muted-foreground text-sm mb-6">Comece a controlar suas finanças hoje</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nome */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Nome completo</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                required
                minLength={2}
                className={`w-full bg-input border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition ${
                  name && !isNameValid ? "border-red-500 focus:ring-red-500" : "border-border focus:ring-primary"
                }`}
              />
              {name && !isNameValid && (
                <p className="text-xs text-red-500 mt-1">Nome deve ter pelo menos 2 caracteres</p>
              )}
            </div>

            {/* E-mail */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                className={`w-full bg-input border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition ${
                  email && !isEmailValid ? "border-red-500 focus:ring-red-500" : "border-border focus:ring-primary"
                }`}
              />
              {email && !isEmailValid && (
                <p className="text-xs text-red-500 mt-1">E-mail inválido</p>
              )}
              {email && isEmailValid && (
                <p className="text-xs text-green-500 mt-1">✓ E-mail válido</p>
              )}
            </div>

            {/* Senha */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Senha</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setShowPasswordRequirements(true)}
                onBlur={() => setShowPasswordRequirements(false)}
                placeholder="Mínimo 8 caracteres"
                required
                className={`w-full bg-input border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition ${
                  password && passwordStrength.score < 3 ? "border-red-500 focus:ring-red-500" : "border-border focus:ring-primary"
                }`}
              />

              {/* Indicador de força */}
              {password && (
                <div className="mt-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${passwordStrength.color}`}
                        style={{
                          width: `${(passwordStrength.score + 1) * 25}%`,
                          backgroundColor:
                            passwordStrength.score === 0
                              ? "#ef4444"
                              : passwordStrength.score === 1
                                ? "#f97316"
                                : passwordStrength.score === 2
                                  ? "#eab308"
                                  : passwordStrength.score === 3
                                    ? "#10b981"
                                    : "#22c55e",
                        }}
                      />
                    </div>
                    <span className={`text-xs font-medium ${passwordStrength.color}`}>
                      {passwordStrength.label}
                    </span>
                  </div>

                  {/* Requisitos */}
                  {showPasswordRequirements && (
                    <div className="bg-muted/50 rounded-lg p-3 space-y-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className={passwordStrength.requirements.minLength ? "text-green-500" : "text-muted-foreground"}>
                          {passwordStrength.requirements.minLength ? "✓" : "○"}
                        </span>
                        <span>Mínimo 8 caracteres</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={passwordStrength.requirements.hasUppercase ? "text-green-500" : "text-muted-foreground"}>
                          {passwordStrength.requirements.hasUppercase ? "✓" : "○"}
                        </span>
                        <span>Letra maiúscula (A-Z)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={passwordStrength.requirements.hasLowercase ? "text-green-500" : "text-muted-foreground"}>
                          {passwordStrength.requirements.hasLowercase ? "✓" : "○"}
                        </span>
                        <span>Letra minúscula (a-z)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={passwordStrength.requirements.hasNumber ? "text-green-500" : "text-muted-foreground"}>
                          {passwordStrength.requirements.hasNumber ? "✓" : "○"}
                        </span>
                        <span>Número (0-9)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={passwordStrength.requirements.hasSymbol ? "text-green-500" : "text-muted-foreground"}>
                          {passwordStrength.requirements.hasSymbol ? "✓" : "○"}
                        </span>
                        <span>Símbolo (!@#$%^&*)</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Confirmar Senha */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Confirmar senha</label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repita a senha"
                required
                className={`w-full bg-input border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition ${
                  confirm && !passwordsMatch ? "border-red-500 focus:ring-red-500" : "border-border focus:ring-primary"
                }`}
              />
              {confirm && passwordsMatch && (
                <p className="text-xs text-green-500 mt-1">✓ Senhas coincidem</p>
              )}
              {confirm && !passwordsMatch && (
                <p className="text-xs text-red-500 mt-1">Senhas não coincidem</p>
              )}
            </div>

            <button
              type="submit"
              disabled={!canSubmit || registerMutation.isPending}
              className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {registerMutation.isPending ? "Criando conta..." : "Criar conta"}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Já tem uma conta?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">
              Fazer login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const requestMutation = trpc.auth.requestPasswordReset.useMutation({
    onSuccess: (data) => {
      if (data.resetToken) {
        setResetToken(data.resetToken);
        setStep("reset");
        toast.success("Token gerado! (Em produção seria enviado por e-mail)");
      } else {
        toast.success("Se o e-mail existir, você receberá as instruções.");
      }
    },
    onError: () => toast.error("Erro ao solicitar redefinição."),
  });

  const resetMutation = trpc.auth.resetPassword.useMutation({
    onSuccess: () => {
      setStep("done");
      toast.success("Senha redefinida com sucesso!");
    },
    onError: (err) => toast.error(err.message || "Token inválido ou expirado."),
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <img
            src="/manus-storage/controllfy-logo_adabf95c.png"
            alt="Controllfy"
            className="h-16 object-contain mb-2"
          />
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 shadow-2xl">
          {step === "request" && (
            <>
              <h1 className="text-2xl font-bold text-foreground mb-1">Recuperar senha</h1>
              <p className="text-muted-foreground text-sm mb-6">
                Informe seu e-mail para receber as instruções de redefinição.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  requestMutation.mutate({ email });
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    required
                    className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
                  />
                </div>
                <button
                  type="submit"
                  disabled={requestMutation.isPending}
                  className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-50"
                >
                  {requestMutation.isPending ? "Enviando..." : "Enviar instruções"}
                </button>
              </form>
            </>
          )}

          {step === "reset" && (
            <>
              <h1 className="text-2xl font-bold text-foreground mb-1">Nova senha</h1>
              <p className="text-muted-foreground text-sm mb-6">
                Defina sua nova senha abaixo.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newPassword !== confirmPassword) {
                    toast.error("As senhas não coincidem.");
                    return;
                  }
                  resetMutation.mutate({ token: resetToken, newPassword });
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Nova senha</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    required
                    minLength={6}
                    className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Confirmar senha</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    required
                    className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
                  />
                </div>
                <button
                  type="submit"
                  disabled={resetMutation.isPending}
                  className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-50"
                >
                  {resetMutation.isPending ? "Salvando..." : "Redefinir senha"}
                </button>
              </form>
            </>
          )}

          {step === "done" && (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">Senha redefinida!</h2>
              <p className="text-muted-foreground text-sm mb-6">Sua senha foi atualizada com sucesso.</p>
              <Link
                href="/login"
                className="inline-block bg-primary text-primary-foreground font-semibold py-3 px-8 rounded-xl hover:opacity-90 transition"
              >
                Fazer login
              </Link>
            </div>
          )}

          {step !== "done" && (
            <p className="text-center text-sm text-muted-foreground mt-6">
              Lembrou a senha?{" "}
              <Link href="/login" className="text-primary font-medium hover:underline">
                Voltar ao login
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

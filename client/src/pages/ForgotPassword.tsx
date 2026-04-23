import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"request" | "done">("request");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetToken, setResetToken] = useState("");

  const requestMutation = trpc.auth.requestPasswordReset.useMutation({
    onSuccess: () => {
      toast.success("Se o e-mail existir, você receberá as instruções de recuperação.");
      setEmail("");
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
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90"
                  disabled={requestMutation.isPending}
                >
                  {requestMutation.isPending ? "Enviando..." : "Enviar instruções"}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm">
                <Link href="/login" className="text-primary hover:underline">
                  Voltar ao login
                </Link>
              </div>
            </>
          )}

          {step === "done" && (
            <>
              <h1 className="text-2xl font-bold text-foreground mb-4">Sucesso!</h1>
              <p className="text-muted-foreground mb-6">
                Verifique seu e-mail para as instruções de redefinição de senha.
              </p>
              <Link href="/login">
                <Button className="w-full bg-primary hover:bg-primary/90">Voltar ao login</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

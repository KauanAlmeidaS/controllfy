import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendPasswordResetEmail(email: string, resetLink: string): Promise<boolean> {
  try {
    const result = await resend.emails.send({
      from: "onboarding@resend.dev", // Use domínio padrão do Resend para testes. Depois adicione seu domínio verificado.
      to: email,
      subject: "Recuperação de Senha — Controllfy",
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #00C853; margin: 0;">Controllfy</h1>
            <p style="color: #888; margin: 5px 0 0 0; font-size: 14px;">Controle Financeiro Inteligente</p>
          </div>
          
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #333; margin-top: 0;">Recuperação de Senha</h2>
            <p style="color: #666; line-height: 1.6;">
              Recebemos uma solicitação para redefinir a senha da sua conta. Clique no botão abaixo para criar uma nova senha.
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetLink}" style="background: #00C853; color: white; padding: 12px 30px; border-radius: 6px; text-decoration: none; font-weight: 600; display: inline-block;">
                Redefinir Senha
              </a>
            </div>
            
            <p style="color: #999; font-size: 12px; margin: 20px 0 0 0;">
              Se você não solicitou uma redefinição de senha, ignore este e-mail.
            </p>
            <p style="color: #999; font-size: 12px; margin: 10px 0 0 0;">
              Este link expira em 1 hora.
            </p>
          </div>
          
          <div style="text-align: center; border-top: 1px solid #eee; padding-top: 20px; color: #999; font-size: 12px;">
            <p>© 2026 Controllfy. Todos os direitos reservados.</p>
          </div>
        </div>
      `,
    });

    return !result.error;
  } catch (error) {
    console.error("[Email] Failed to send password reset email:", error);
    return false;
  }
}

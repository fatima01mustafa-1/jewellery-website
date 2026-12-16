export type EmailConfig = {
  apiKey: string;
  from: string;
};

/** Returns null when email is not configured (local/dev without Resend). */
export function getEmailConfig(): EmailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.ORDER_EMAIL_FROM?.trim();
  if (!apiKey || !from) return null;
  return { apiKey, from };
}

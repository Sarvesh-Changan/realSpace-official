import 'server-only';

import type { Lead } from '@prisma/client';

type ReraWhatsAppNotification = {
  name: string;
  phone: string;
  email?: string | null;
  interestedIn: string;
  budgetLabel?: string | null;
  locality?: string | null;
  message?: string | null;
  source: string;
  propertyTitle?: string | null;
  details?: Record<string, string> | null;
};

function toWhatsAppRecipient(value: string | undefined): string | null {
  if (!value) return null;
  const digits = value.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

function renderSummary(lines: Array<string | null | undefined>): string {
  return lines.filter((line): line is string => Boolean(line)).join('\n').slice(0, 900);
}

function formatBudget(amount: number | null | undefined): string | null {
  return amount == null ? null : `Estimated budget: ₹${amount.toLocaleString('en-IN')}`;
}

async function sendWhatsAppTemplate(
  recipientValue: string | undefined,
  summary: string,
  context: 'main' | 'RERA'
): Promise<boolean> {
  try {
    const recipient = toWhatsAppRecipient(recipientValue);
    const token = process.env.WHATSAPP_CLOUD_API_TOKEN?.trim();
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
    const apiVersion = process.env.WHATSAPP_GRAPH_API_VERSION?.trim();
    const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim() || 'realspace_enquiry_notification';
    const language = process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || 'en_US';

    if (!recipient) {
      console.warn(`WhatsApp ${context} notification skipped: recipient number is missing or invalid.`);
      return false;
    }
    if (!token || !phoneNumberId || !apiVersion) {
      console.warn(`WhatsApp ${context} notification skipped: Cloud API credentials or API version are not configured.`);
      return false;
    }

    const response = await fetch(
      `https://graph.facebook.com/${encodeURIComponent(apiVersion)}/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: recipient,
          type: 'template',
          template: {
            name: templateName,
            language: { code: language },
            components: [
              {
                type: 'body',
                parameters: [{ type: 'text', text: summary }],
              },
            ],
          },
        }),
        signal: AbortSignal.timeout(10_000),
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      console.error(`WhatsApp ${context} notification delivery failed (HTTP ${response.status}).`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(
      `WhatsApp ${context} notification delivery failed:`,
      error instanceof Error ? error.message : 'Unknown error'
    );
    return false;
  }
}

export async function sendMainLeadWhatsAppNotification(lead: Lead): Promise<boolean> {
  const selections =
    lead.selections && typeof lead.selections === 'object' && !Array.isArray(lead.selections)
      ? (lead.selections as Record<string, unknown>)
      : {};
  const lines = [
    `Source: ${lead.source}`,
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email || 'Not provided'}`,
    `Location: ${lead.location || 'Not provided'}`,
    selections.bhkType ? `Home type: ${String(selections.bhkType)}` : null,
    selections.packageTier ? `Package: ${String(selections.packageTier)}` : null,
    selections.budgetRangeLabel ? `Budget range: ${String(selections.budgetRangeLabel)}` : null,
    formatBudget(lead.estimatedBudget) ??
      (lead.estimatedBudgetLow != null && lead.estimatedBudgetHigh != null
        ? `Estimated budget: ₹${lead.estimatedBudgetLow.toLocaleString('en-IN')} - ₹${lead.estimatedBudgetHigh.toLocaleString('en-IN')}`
        : null),
    lead.requirements ? `Requirements: ${lead.requirements}` : null,
  ];

  return sendWhatsAppTemplate(
    process.env.WHATSAPP_MAIN_RECIPIENT,
    renderSummary(lines),
    'main'
  );
}

export async function sendReraWhatsAppNotification(
  enquiry: ReraWhatsAppNotification
): Promise<boolean> {
  const summary = renderSummary([
    `Source: ${enquiry.source}`,
    enquiry.propertyTitle ? `Property: ${enquiry.propertyTitle}` : null,
    `Name: ${enquiry.name}`,
    `Phone: ${enquiry.phone}`,
    `Email: ${enquiry.email || 'Not provided'}`,
    `Interest: ${enquiry.interestedIn}`,
    `Locality: ${enquiry.locality || 'Not specified'}`,
    `Budget: ${enquiry.budgetLabel || 'Not specified'}`,
    enquiry.message ? `Message: ${enquiry.message}` : null,
    ...Object.entries(enquiry.details ?? {}).map(([key, value]) => `${key}: ${value}`),
  ]);

  return sendWhatsAppTemplate(
    process.env.WHATSAPP_RERA_RECIPIENT,
    summary,
    'RERA'
  );
}

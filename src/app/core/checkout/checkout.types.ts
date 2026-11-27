// O JSON das rotas públicas do checkout (contrato em docs/checkout.md do gateway).

export type CheckoutStatus = 'open' | 'pending' | 'completed' | 'expired';

export type PaymentMethod = 'pix' | 'boleto' | 'automatic';

export type Period = 'monthly' | 'yearly';

export interface CheckoutPayment {
  method: PaymentMethod;
  pix_copy_paste: string;
  boleto_line: string;
  boleto_url: string;
  due_date: string | null;
  authorization_expires_at: string | null;
}

export interface CheckoutSession {
  id: string;
  status: CheckoutStatus;
  application: { name: string };
  customer: { name: string; email: string };
  plan: string;
  period: Period;
  price_cents: number;
  price: string;
  methods: PaymentMethod[];
  expires_at: string;
  payment: CheckoutPayment | null;
  success_url: string;
  cancel_url: string;
}

/** Corpo dos erros do gateway: {"error": código, "message": texto para a pessoa}. */
export interface GatewayError {
  error: string;
  message: string;
}

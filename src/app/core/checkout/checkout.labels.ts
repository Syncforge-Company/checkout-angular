import { Period, PaymentMethod } from './checkout.types';

export interface MethodInfo {
  title: string;
  description: string;
  icon: string;
  action: string;
  /** O botão de trocar para esta forma ("Pagar com boleto"). */
  payWith: string;
}

/** Como cada forma de pagamento aparece na tela. */
export const METHOD_INFO: Record<PaymentMethod, MethodInfo> = {
  pix: {
    title: 'Pix',
    description: 'Pague agora pelo app do banco. A confirmação chega em segundos.',
    icon: 'lucideQrCode',
    action: 'Gerar Pix',
    payWith: 'Pagar com Pix',
  },
  boleto: {
    title: 'Boleto',
    description: 'Pague no app do banco ou numa lotérica até o vencimento.',
    icon: 'lucideBarcode',
    action: 'Gerar boleto',
    payWith: 'Pagar com boleto',
  },
  automatic: {
    title: 'Pix Automático',
    description: 'Autorize uma vez no app do banco e as próximas cobranças são pagas sozinhas.',
    icon: 'lucideRepeat',
    action: 'Autorizar Pix Automático',
    payWith: 'Pagar com Pix Automático',
  },
};

const PERIODS: Record<Period, { label: string; suffix: string }> = {
  monthly: { label: 'Mensal', suffix: '/mês' },
  yearly: { label: 'Anual', suffix: '/ano' },
};

/** "plus" → "Plus": o código do plano vem da aplicação. */
export function planLabel(plan: string): string {
  return plan ? plan.charAt(0).toUpperCase() + plan.slice(1) : '';
}

export function periodLabel(period: Period): string {
  return PERIODS[period]?.label ?? period;
}

export function periodSuffix(period: Period): string {
  return PERIODS[period]?.suffix ?? '';
}

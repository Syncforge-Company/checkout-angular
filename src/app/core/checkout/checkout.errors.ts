import { HttpErrorResponse } from '@angular/common/http';

import { GatewayError } from './checkout.types';

// Códigos cujo texto do gateway fala da assinatura, não do checkout.
const MESSAGES: Record<string, string> = {
  invalid_transition:
    'Não dá para usar essa forma de pagamento neste link. Volte à aplicação e comece um pagamento novo.',
};

/** O texto que a pessoa vê quando uma chamada ao gateway falha. */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Sem conexão com o servidor. Confira a internet e tente de novo.';
    }
    // Só o corpo de erro do gateway ({error, message}) tem texto para a pessoa.
    const body = err.error as Partial<GatewayError> | null;
    if (body && typeof body.error === 'string' && typeof body.message === 'string') {
      if (MESSAGES[body.error]) {
        return MESSAGES[body.error];
      }
      if (err.status < 500) {
        return body.message;
      }
    }
  }
  return 'Algo deu errado do nosso lado. Tente de novo em instantes.';
}

export function isNotFound(err: unknown): boolean {
  return err instanceof HttpErrorResponse && err.status === 404;
}

export function isExpired(err: unknown): boolean {
  return err instanceof HttpErrorResponse && err.status === 410;
}

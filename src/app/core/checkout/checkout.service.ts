import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { CheckoutSession, PaymentMethod } from './checkout.types';

/** As rotas públicas do checkout ficam na mesma origem da tela: em produção o Caddy
 *  manda /checkout/sessions para a api; no ng serve, o proxy.conf.json manda para a api
 *  do Docker (localhost:8080). */
export const API_BASE = '/checkout/sessions';

/** Ler a sessão e escolher a forma de pagamento. */
@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private readonly http = inject(HttpClient);

  get(id: string): Observable<CheckoutSession> {
    return this.http.get<CheckoutSession>(`${API_BASE}/${encodeURIComponent(id)}`);
  }

  pay(id: string, method: PaymentMethod): Observable<CheckoutSession> {
    return this.http.post<CheckoutSession>(`${API_BASE}/${encodeURIComponent(id)}/pay`, {
      method,
    });
  }
}

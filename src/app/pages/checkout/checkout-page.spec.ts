import { Clipboard } from '@angular/cdk/clipboard';
import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import localePt from '@angular/common/locales/pt';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { toast } from 'ngx-sonner';

import { API_BASE } from '../../core/checkout/checkout.service';
import { CheckoutPayment, CheckoutSession } from '../../core/checkout/checkout.types';
import { Celebration } from '../../shared/services/celebration';
import { CheckoutPage, POLL_MS } from './checkout-page';

registerLocaleData(localePt);

const url = `${API_BASE}/s1`;

function session(over: Partial<CheckoutSession> = {}): CheckoutSession {
  return {
    id: 's1',
    status: 'open',
    application: { name: 'Exemplo' },
    customer: { name: 'Loja Exemplo', email: 'fi********@loja.example' },
    plan: 'plus',
    period: 'yearly',
    price_cents: 45000,
    price: 'R$ 450,00',
    methods: ['pix', 'boleto', 'automatic'],
    expires_at: '2027-03-02T12:00:00Z',
    payment: null,
    success_url: 'https://app.example/ok',
    cancel_url: 'https://app.example/plano',
    ...over,
  };
}

function payment(over: Partial<CheckoutPayment> = {}): CheckoutPayment {
  return {
    method: 'pix',
    pix_copy_paste: '000201PIXDETESTE',
    boleto_line: '',
    boleto_url: '',
    due_date: '2027-03-01T00:00:00-04:00',
    authorization_expires_at: null,
    ...over,
  };
}

describe('CheckoutPage', () => {
  let fixture: ComponentFixture<CheckoutPage>;
  let http: HttpTestingController;
  let copy: ReturnType<typeof vi.fn>;
  let celebrate: ReturnType<typeof vi.fn>;

  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';
  /** O modal do QR fica fora da página: no container de overlay do CDK. */
  const dialog = () => document.querySelector<HTMLElement>('.cdk-overlay-container [role=dialog]');
  const button = (label: string) =>
    ([...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[]).find((b) =>
      b.textContent?.includes(label),
    );
  const currentStep = () =>
    (fixture.nativeElement as HTMLElement)
      .querySelector('[aria-current=step]')
      ?.textContent?.trim();
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  async function open(first: CheckoutSession | { status: number }) {
    fixture = TestBed.createComponent(CheckoutPage);
    fixture.componentRef.setInput('id', 's1');
    fixture.detectChanges();
    const req = http.expectOne(url);
    if ('id' in first) {
      req.flush(first);
    } else {
      req.flush(
        { error: 'not_found', message: 'Checkout não encontrado.' },
        { status: first.status, statusText: 'x' },
      );
    }
    await render();
  }

  beforeEach(() => {
    copy = vi.fn(() => true);
    celebrate = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'pt-BR' },
        { provide: Clipboard, useFactory: () => ({ copy }) },
        { provide: Celebration, useFactory: () => ({ fire: celebrate }) },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('mostra o plano, o preço e as formas de pagamento', async () => {
    await open(session());
    expect(text()).toContain('Plano Plus');
    expect(text()).toContain('R$ 450,00');
    expect(text()).toContain('/ano');
    expect(text()).toContain('Pix Automático');
    expect(text()).not.toContain('12345678000190');
  });

  it('começa na etapa da forma de pagamento', async () => {
    await open(session());
    expect(currentStep()).toContain('Forma de pagamento');
    expect(dialog()).toBeNull();
  });

  it('gera o Pix, passa para a etapa do pagamento e abre o modal com o QR e o código', async () => {
    await open(session());
    const submit = fixture.nativeElement.querySelector('button[type=submit]') as HTMLButtonElement;
    expect(submit.textContent).toContain('Continuar com Pix');
    submit.click();
    const req = http.expectOne(`${url}/pay`);
    expect(req.request.body).toEqual({ method: 'pix' });
    req.flush(session({ status: 'pending', payment: payment() }));
    await render();
    expect(currentStep()).toContain('Pagamento');
    const modal = dialog();
    expect(modal?.textContent).toContain('Pague com Pix');
    expect(modal?.textContent).toContain('Vencimento em 01/03/2027');
    expect(modal?.querySelector<HTMLInputElement>('app-copy-field input')?.value).toBe(
      '000201PIXDETESTE',
    );
  });

  it('ao abrir o modal, copia o código Pix e avisa', async () => {
    const success = vi.spyOn(toast, 'success');
    await open(session({ status: 'pending', payment: payment() }));
    expect(copy).toHaveBeenCalledWith('000201PIXDETESTE');
    expect(success).toHaveBeenCalledWith('Código Pix copiado');
  });

  it('sem aviso quando o navegador não deixa copiar', async () => {
    copy.mockReturnValue(false);
    const success = vi.spyOn(toast, 'success');
    await open(session({ status: 'pending', payment: payment() }));
    expect(dialog()).not.toBeNull();
    expect(success).not.toHaveBeenCalled();
  });

  it('fechar o modal deixa o botão de ver o QR de novo', async () => {
    await open(session({ status: 'pending', payment: payment() }));
    dialog()!.querySelector<HTMLButtonElement>('button[aria-label="Fechar"]')!.click();
    await render();
    expect(dialog()).toBeNull();
    button('Ver QR code')!.click();
    await render();
    expect(dialog()?.textContent).toContain('Pague com Pix');
  });

  it('mostra o erro do pagamento sem sair da escolha', async () => {
    await open(session());
    (fixture.nativeElement.querySelector('button[type=submit]') as HTMLButtonElement).click();
    http
      .expectOne(`${url}/pay`)
      .flush(
        { error: 'invalid_transition', message: 'x' },
        { status: 409, statusText: 'Conflict' },
      );
    await render();
    expect(text()).toContain('Volte à aplicação e comece um pagamento novo');
    expect(text()).toContain('Como você quer pagar?');
  });

  it('consulta de novo enquanto espera e mostra o pagamento confirmado', async () => {
    vi.useFakeTimers();
    await open(session({ status: 'pending', payment: payment() }));
    vi.advanceTimersByTime(POLL_MS);
    http.expectOne(url).flush(session({ status: 'completed', payment: payment() }));
    await render();
    expect(text()).toContain('Pagamento confirmado');
    expect(text()).toContain('Voltar para Exemplo');
    expect(dialog()).toBeNull();
    // confirmado: só o cartão da confirmação, centralizado, sem o resumo e sem as etapas
    expect(fixture.nativeElement.querySelector('app-payment-confirmed')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-order-summary')).toBeNull();
    expect(fixture.nativeElement.querySelector('app-checkout-steps')).toBeNull();
  });

  it('comemora com confetes e o ✓ se formando quando o pagamento confirma', async () => {
    vi.useFakeTimers();
    await open(session({ status: 'pending', payment: payment() }));
    expect(celebrate).not.toHaveBeenCalled();
    vi.advanceTimersByTime(POLL_MS);
    http.expectOne(url).flush(session({ status: 'completed', payment: payment() }));
    await render();
    expect(celebrate).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.querySelector('app-success-check svg')).not.toBeNull();
    // as próximas consultas e a contagem não repetem os confetes
    vi.advanceTimersByTime(2000);
    await render();
    expect(celebrate).toHaveBeenCalledTimes(1);
  });

  it('volta para a success_url depois da contagem', async () => {
    vi.useFakeTimers();
    await open(session({ status: 'completed', payment: payment() }));
    const leave = vi
      .spyOn(fixture.componentInstance as unknown as { leave: (u: string) => void }, 'leave')
      .mockImplementation(() => undefined);
    vi.advanceTimersByTime(5000);
    expect(leave).toHaveBeenCalledWith('https://app.example/ok');
  });

  it('no Pix Automático, oferece trocar para Pix ou boleto', async () => {
    await open(
      session({
        status: 'pending',
        payment: payment({
          method: 'automatic',
          due_date: null,
          authorization_expires_at: '2027-03-03T12:00:00Z',
        }),
      }),
    );
    expect(dialog()?.textContent).toContain('Autorize o Pix Automático');
    button('Pagar com boleto')!.click();
    expect(http.expectOne(`${url}/pay`).request.body).toEqual({ method: 'boleto' });
  });

  it('mostra o boleto com a linha e o PDF', async () => {
    await open(
      session({
        status: 'pending',
        payment: payment({
          method: 'boleto',
          pix_copy_paste: '',
          boleto_line: '23790.0000',
          boleto_url: 'https://banco.example/b.pdf',
        }),
      }),
    );
    expect(text()).toContain('Pague o boleto');
    expect(dialog()).toBeNull();
    const link = fixture.nativeElement.querySelector('a[target=_blank]') as HTMLAnchorElement;
    expect(link.href).toBe('https://banco.example/b.pdf');
  });

  it('avisa quando o link expirou', async () => {
    await open(session({ status: 'expired' }));
    expect(text()).toContain('Este link de pagamento expirou');
  });

  it('avisa quando a sessão não existe', async () => {
    await open({ status: 404 });
    expect(text()).toContain('Link de pagamento não encontrado');
  });
});

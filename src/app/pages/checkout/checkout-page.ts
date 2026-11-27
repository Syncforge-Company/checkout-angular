import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft } from '@ng-icons/lucide';
import {
  EMPTY,
  catchError,
  exhaustMap,
  filter,
  finalize,
  fromEvent,
  merge,
  switchMap,
  take,
  timer,
} from 'rxjs';

import { errorMessage, isExpired, isNotFound } from '../../core/checkout/checkout.errors';
import { CheckoutService } from '../../core/checkout/checkout.service';
import { CheckoutSession, PaymentMethod } from '../../core/checkout/checkout.types';
import { StatusPanel } from '../../shared/components/status-panel/status-panel';
import { Celebration } from '../../shared/services/celebration';
import { BoletoPayment } from './components/boleto-payment/boleto-payment';
import { CheckoutSteps } from './components/checkout-steps/checkout-steps';
import { MethodPicker } from './components/method-picker/method-picker';
import { OrderSummary } from './components/order-summary/order-summary';
import { PaymentConfirmed } from './components/payment-confirmed/payment-confirmed';
import { PixPayment } from './components/pix-payment/pix-payment';

/** De quanto em quanto tempo a tela pergunta se o pagamento caiu. */
export const POLL_MS = 3000;
/** Quantos segundos a tela mostra "pago" antes de voltar para a aplicação. */
export const REDIRECT_SECONDS = 5;

type LoadState = 'loading' | 'ready' | 'not-found' | 'error';

/** A página /c/:id: lê a sessão, mostra o que muda em cada situação e consulta de novo
 *  enquanto espera o pagamento. */
@Component({
  selector: 'app-checkout-page',
  imports: [
    BoletoPayment,
    CheckoutSteps,
    MethodPicker,
    NgIcon,
    OrderSummary,
    PaymentConfirmed,
    PixPayment,
    StatusPanel,
  ],
  viewProviders: [provideIcons({ lucideArrowLeft })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // ocupa a altura do main: a confirmação se centraliza nela
  host: { class: 'flex flex-1 flex-col' },
  templateUrl: './checkout-page.html',
})
export class CheckoutPage implements OnInit {
  /** O id da sessão, vindo da rota (withComponentInputBinding). */
  readonly id = input.required<string>();

  protected readonly state = signal<LoadState>('loading');
  protected readonly session = signal<CheckoutSession | null>(null);
  protected readonly loadError = signal('');
  protected readonly paying = signal<PaymentMethod | null>(null);
  protected readonly payError = signal<string | null>(null);
  protected readonly countdown = signal(REDIRECT_SECONDS);

  /** A etapa do indicador: 0 escolher a forma, 1 pagar. Confirmado tem tela própria. */
  protected readonly step = computed(() => (this.session()?.status === 'pending' ? 1 : 0));

  /** Para onde o Pix Automático ainda pode trocar: as outras formas da sessão. */
  protected readonly alternatives = computed(
    () => this.session()?.methods.filter((m) => m !== 'automatic') ?? [],
  );

  private readonly api = inject(CheckoutService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly celebration = inject(Celebration);

  private readonly waiting = computed(() => this.session()?.status === 'pending');
  private readonly completed = computed(() => this.session()?.status === 'completed');

  constructor() {
    // Enquanto espera o pagamento: consulta a cada 3 s com a aba visível, e logo que a
    // pessoa volta para a aba (depois de pagar no app do banco, por exemplo).
    const visible$ = fromEvent(this.document, 'visibilitychange').pipe(
      filter(() => this.document.visibilityState === 'visible'),
    );
    toObservable(this.waiting)
      .pipe(
        switchMap((waiting) =>
          waiting
            ? merge(timer(POLL_MS, POLL_MS), visible$).pipe(
                filter(() => this.document.visibilityState === 'visible'),
                exhaustMap(() => this.api.get(this.id()).pipe(catchError(() => EMPTY))),
              )
            : EMPTY,
        ),
        takeUntilDestroyed(),
      )
      .subscribe((session) => this.session.set(session));

    // Pago: comemora assim que a sessão confirma. O computed só muda uma vez, então as
    // consultas seguintes não repetem os confetes.
    effect(() => {
      if (this.completed()) {
        untracked(() => this.celebration.fire());
      }
    });

    // Pago: conta 5 s e volta para a aplicação.
    toObservable(this.completed)
      .pipe(
        switchMap((done) => (done ? timer(0, 1000).pipe(take(REDIRECT_SECONDS + 1)) : EMPTY)),
        takeUntilDestroyed(),
      )
      .subscribe((tick) => {
        const left = REDIRECT_SECONDS - tick;
        this.countdown.set(left);
        const session = this.session();
        if (left === 0 && session) {
          this.leave(session.success_url);
        }
      });
  }

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.state.set('loading');
    this.api
      .get(this.id())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (session) => {
          this.session.set(session);
          this.state.set('ready');
        },
        error: (err) => {
          if (isNotFound(err)) {
            this.state.set('not-found');
            return;
          }
          this.loadError.set(errorMessage(err));
          this.state.set('error');
        },
      });
  }

  protected pay(method: PaymentMethod): void {
    this.paying.set(method);
    this.payError.set(null);
    this.api
      .pay(this.id(), method)
      .pipe(
        finalize(() => this.paying.set(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (session) => this.session.set(session),
        error: (err) => {
          // Venceu ou sumiu enquanto a pessoa escolhia: a leitura mostra a situação nova.
          if (isExpired(err) || isNotFound(err)) {
            this.load();
            return;
          }
          this.payError.set(errorMessage(err));
        },
      });
  }

  protected leave(url: string): void {
    this.document.location.assign(url);
  }
}

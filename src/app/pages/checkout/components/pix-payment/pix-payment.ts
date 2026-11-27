import { Clipboard } from '@angular/cdk/clipboard';
import { Dialog, DialogRef } from '@angular/cdk/dialog';
import { Overlay } from '@angular/cdk/overlay';
import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendarClock, lucideCircleAlert, lucideQrCode } from '@ng-icons/lucide';
import { toast } from 'ngx-sonner';

import { METHOD_INFO } from '../../../../core/checkout/checkout.labels';
import { CheckoutPayment, PaymentMethod } from '../../../../core/checkout/checkout.types';
import { PixDialog, PixDialogData } from '../pix-dialog/pix-dialog';
import { WaitingNotice } from '../waiting-notice/waiting-notice';

/** Telas até esta largura abrem o modal como folha vinda de baixo. */
const PHONE_QUERY = '(max-width: 639px)';

/** Etapa 2 do Pix (ou do Pix Automático): o QR e o código ficam no modal, que abre sozinho
 *  quando o pagamento aparece; a página mostra o vencimento, o "aguardando" e o botão de
 *  abrir o modal de novo. */
@Component({
  selector: 'app-pix-payment',
  imports: [DatePipe, NgIcon, WaitingNotice],
  viewProviders: [provideIcons({ lucideCalendarClock, lucideCircleAlert, lucideQrCode })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pix-payment.html',
})
export class PixPayment {
  readonly payment = input.required<CheckoutPayment>();
  /** Formas para onde o Pix Automático ainda pode trocar (Pix, boleto). */
  readonly alternatives = input<PaymentMethod[]>([]);
  readonly busy = input<PaymentMethod | null>(null);
  readonly error = input<string | null>(null);
  readonly switchTo = output<PaymentMethod>();

  protected readonly info = METHOD_INFO;
  protected readonly automatic = computed(() => this.payment().method === 'automatic');

  private readonly dialog = inject(Dialog);
  private readonly overlay = inject(Overlay);
  private readonly clipboard = inject(Clipboard);
  private ref: DialogRef | null = null;

  constructor() {
    // Abre o modal quando surge um código novo: ao gerar o Pix e ao trocar o Pix Automático
    // por Pix. As consultas a cada 3 s trazem o mesmo código e não reabrem.
    const code = computed(() => this.payment().pix_copy_paste);
    effect(() => {
      if (code()) {
        untracked(() => this.openQr());
      }
    });
    inject(DestroyRef).onDestroy(() => this.ref?.close());
  }

  protected openQr(): void {
    this.ref?.close();
    const phone = typeof matchMedia === 'function' && matchMedia(PHONE_QUERY).matches;
    const position = this.overlay.position().global().centerHorizontally();
    this.ref = this.dialog.open<unknown, PixDialogData>(PixDialog, {
      data: { payment: this.payment },
      ariaLabelledBy: 'pix-dialog-title',
      backdropClass: 'cdk-overlay-dark-backdrop',
      width: phone ? '100%' : '440px',
      maxWidth: '100vw',
      positionStrategy: phone ? position.bottom('0') : position.centerVertically(),
    });
    // O código já vai para a área de transferência: a pessoa só cola no app do banco. Sem a
    // permissão do navegador (ex.: Safari fora do clique), não copia e não avisa.
    if (this.clipboard.copy(this.payment().pix_copy_paste)) {
      toast.success('Código Pix copiado');
    }
  }
}

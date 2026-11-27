import { ChangeDetectionStrategy, Component, input, linkedSignal, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBarcode,
  lucideCircleAlert,
  lucideLoaderCircle,
  lucideQrCode,
  lucideRepeat,
} from '@ng-icons/lucide';

import { METHOD_INFO } from '../../../../core/checkout/checkout.labels';
import { PaymentMethod } from '../../../../core/checkout/checkout.types';

/** Escolha da forma de pagamento. Escolher gera a cobrança, por isso a escolha só vale
 *  no botão, não ao marcar a opção. */
@Component({
  selector: 'app-method-picker',
  imports: [NgIcon],
  viewProviders: [
    provideIcons({
      lucideBarcode,
      lucideCircleAlert,
      lucideLoaderCircle,
      lucideQrCode,
      lucideRepeat,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './method-picker.html',
})
export class MethodPicker {
  readonly methods = input.required<PaymentMethod[]>();
  /** A forma sendo gerada agora (null: nenhuma). */
  readonly busy = input<PaymentMethod | null>(null);
  readonly error = input<string | null>(null);
  readonly choose = output<PaymentMethod>();

  protected readonly info = METHOD_INFO;
  protected readonly selected = linkedSignal(() => this.methods()[0]);

  protected submit(event: Event): void {
    event.preventDefault();
    const method = this.selected();
    if (method && this.busy() === null) {
      this.choose.emit(method);
    }
  }
}

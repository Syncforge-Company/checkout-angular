import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLoaderCircle } from '@ng-icons/lucide';

/** "Aguardando o pagamento…": avisa que a tela atualiza sozinha. */
@Component({
  selector: 'app-waiting-notice',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideLoaderCircle })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="status" class="mt-6 flex gap-3 rounded-xl bg-brand-soft p-4 text-sm">
      <ng-icon
        name="lucideLoaderCircle"
        size="20"
        class="mt-0.5 shrink-0 animate-spin text-brand motion-reduce:animate-none"
        aria-hidden="true"
      />
      <div>
        <p class="font-medium text-navy">{{ message() }}</p>
        <p class="mt-0.5 text-slate-600">{{ hint() }}</p>
      </div>
    </div>
  `,
})
export class WaitingNotice {
  readonly message = input.required<string>();
  readonly hint = input.required<string>();
}

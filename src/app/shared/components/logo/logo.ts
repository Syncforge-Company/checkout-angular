import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Símbolo e nome da SyncForge (o mesmo vetor da landing). */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex items-center gap-2' },
  template: `
    <svg viewBox="0 0 430 439" class="size-7" fill="#0a50e0" aria-hidden="true">
      <path
        d="M155,0 L425,0 L343,104 L317,141 L317,75 L315,72 L187,72 L104,170 L178,229 L213,253 L224,256 L239,256 L275,248 L244,285 L224,299 L205,305 L175,304 L154,294 L0,176 Z"
      />
      <path
        d="M245,139 L264,140 L281,147 L424,257 L429,263 L279,438 L6,438 L118,297 L118,367 L120,370 L249,370 L331,275 L334,269 L327,262 L246,200 L228,189 L217,186 L203,186 L167,195 L190,166 L203,154 L224,143 Z"
      />
    </svg>
    <span class="text-lg font-semibold tracking-tight text-navy">SyncForge</span>
  `,
})
export class Logo {}

import { ChangeDetectionStrategy, Component } from '@angular/core';

/** O símbolo de correto se formando: o círculo se desenha e depois o ✓ é traçado dentro. */
@Component({
  selector: 'app-success-check',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mx-auto block size-20' },
  template: `
    <svg viewBox="0 0 80 80" class="size-full" aria-hidden="true">
      <circle class="fill" cx="40" cy="40" r="36" />
      <circle class="ring" cx="40" cy="40" r="36" pathLength="1" />
      <path class="tick" d="M25 41 L35.5 51.5 L56 30" pathLength="1" />
    </svg>
  `,
  styles: `
    .fill {
      fill: #ecfdf5;
      transform-origin: center;
      animation: pop 0.45s ease-out both;
    }
    .ring,
    .tick {
      fill: none;
      stroke: #059669;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
    }
    .ring {
      stroke-width: 4;
      transform: rotate(-90deg);
      transform-origin: center;
      animation: draw 0.6s ease-out 0.1s forwards;
    }
    .tick {
      stroke-width: 6;
      animation: draw 0.4s ease-out 0.65s forwards;
    }
    @keyframes draw {
      to {
        stroke-dashoffset: 0;
      }
    }
    @keyframes pop {
      from {
        transform: scale(0.6);
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .fill,
      .ring,
      .tick {
        animation: none;
        stroke-dashoffset: 0;
      }
    }
  `,
})
export class SuccessCheck {}

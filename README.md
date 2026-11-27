# checkout-angular

Tela de checkout do gateway de pagamentos da SyncForge. A aplicação manda o cliente para `/c/<id>`; a tela mostra o plano e o preço, o cliente escolhe Pix, boleto ou Pix Automático, paga e volta para a aplicação.

A tela só conversa com as duas rotas públicas do gateway (o contrato está em `docs/checkout.md` do gateway):

| Rota | Para quê |
|---|---|
| `GET /checkout/sessions/{id}` | Plano, preço, formas, situação e o pagamento |
| `POST /checkout/sessions/{id}/pay` | Escolhe a forma e devolve o QR ou o boleto |

## Rodando

1. Suba o gateway: no repositório dele, `make docker-run` (a api fica em `localhost:8080`).
2. Aqui: `npm install` e `npm start` (abre em `http://localhost:4200`).
3. Crie uma sessão com o `curl` assinado do README do gateway e abra a `url` que ele devolve.
4. Para simular o pagamento: `curl -X POST localhost:8080/dev/bank/charges/<id>/pay`, com o id que vem depois de `SIMULADO-PIX-` no Pix Copia e Cola (no Pix Automático, `/dev/bank/recurrences/<id>/authorize`).

A tela chama a api na **própria origem** (`/checkout/sessions`). No `ng serve`, o `proxy.conf.json` repassa essas chamadas para `localhost:8080`; em produção, o Caddy faz o mesmo na frente da api. Por isso não há arquivo de ambiente nem CORS envolvido.

## Situações da tela

O cartão de pagamento tem três etapas, com o indicador no topo: **1. Forma de pagamento → 2. Pagamento → 3. Confirmação**. No computador, o resumo (preço e cliente) fica à direita.

| `status` | O que aparece |
|---|---|
| `open` | O resumo e a escolha da forma |
| `pending` | No Pix e no Pix Automático, o QR code e o Pix Copia e Cola num modal que abre sozinho (no celular ele sobe de baixo) e já copia o código, com o aviso "Código Pix copiado"; fechado, o botão "Ver QR code" abre de novo. No boleto, a linha e o PDF na própria página. A tela consulta a cada 3 s (e logo que a aba volta a ficar visível) |
| `completed` | Tela própria, no centro: o ✓ se formando, confetes e, em 5 s, a volta para a `success_url` |
| `expired` | Aviso e botão para a `cancel_url` |

No Pix Automático ainda pendente, a tela oferece trocar para Pix ou boleto (a única troca que o gateway aceita).

## Estrutura

```text
src/app/
  core/checkout/          tipos, serviço HTTP, textos e mensagens de erro
  shared/components/      logo, campo de copiar, cartão de situação
  pages/checkout/         a página /c/:id
    components/           resumo, escolha da forma, Pix, boleto, "aguardando"
  pages/not-found/        qualquer outro endereço
```

Cada componente fica na sua pasta, com o `.ts` e, quando o template é grande, o `.html` ao lado.

## Bibliotecas

| Biblioteca | Para quê |
|---|---|
| Tailwind CSS 4 | Estilo; as cores da SyncForge estão no `@theme` de `src/styles.css` |
| `angularx-qrcode` | Desenha o QR a partir do Pix Copia e Cola |
| `@ng-icons/lucide` | Ícones |
| `@angular/cdk` (clipboard e dialog) | Copiar o código, com alternativa para navegadores sem a API de área de transferência, e o modal do QR |
| `ngx-sonner` | O aviso "Código Pix copiado" |
| `canvas-confetti` | Os confetes da confirmação |
| `@fontsource/poppins` | A fonte da marca, servida junto com a tela (sem Google Fonts) |

## Testes

```bash
npm test -- --watch=false
```

Vitest, com os componentes renderizados e o HTTP simulado (`HttpTestingController`).

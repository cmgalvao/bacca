# Ligar a agenda do Google ao site

Leva uns 20 minutos. Os passos 1 a 4 são feitos **na conta Google do Bacca**, porque o programa lê e escreve na agenda dela. Nenhuma senha vai para o site nem para o GitHub.

## Como funciona

1. O cliente vê a agenda no site. Aparece só livre, ocupado ou fora do expediente.
2. Ele escolhe um horário e informa nome e WhatsApp. Entra um evento amarelo **[A CONFIRMAR]** na agenda do Google, e o Bacca recebe um e-mail.
3. O cliente cai na página que abre o WhatsApp com a mensagem e o código prontos.
4. O Bacca confirma ou libera pelo link do e-mail, pelo painel ou apagando o "[A CONFIRMAR]" do título no próprio Google.
5. Sem confirmação em 24 horas (ou até 1 hora antes do horário), o evento some e o horário volta a ficar livre.

O que o Bacca marca à mão, como as reservas que chegam pelo WhatsApp, aparece como ocupado no site em cerca de um minuto.

## O que protege contra robôs

- **Verificação Cloudflare Turnstile**, conferida no servidor. Sem ela configurada, nenhuma reserva passa.
- **Campo escondido** que só robô preenche.
- **Ritmo:** 20 tentativas a cada 10 minutos, somando todo mundo.
- **Limites:** 1 reserva futura por WhatsApp, 3 pedidos sem confirmação por dia da agenda e 8 ao todo. Mesmo um robô que passe por tudo não lota a agenda.
- **Validade:** pedido não confirmado cai sozinho.
- **Botão de emergência:** no painel, desligue "Aceitar reservas pelo site".

O WhatsApp digitado não é verificado por código. Quem garante que o cliente é real é a mensagem que chega para o Bacca antes de ele confirmar.

## 1. Criar o programa

1. Entre em <https://script.google.com> com a conta do Bacca e crie um **Novo projeto** chamado `Agenda do site`.
2. Em **Configurações do projeto**, marque **Mostrar arquivo de manifesto "appsscript.json"**.
3. Crie os arquivos com estes nomes e cole o conteúdo da pasta `agenda/`: `Nucleo` e `Servidor` (tipo Script), `Painel` e `Decidir` (tipo HTML) e `appsscript.json`. Apague o `Código.gs` que vem pronto.

## 2. Criar a verificação contra robôs

1. Em <https://dash.cloudflare.com>, abra **Turnstile** e crie um widget (é gratuito).
2. Em domínios, inclua `cmgalvao.github.io` e, depois, o domínio oficial.
3. Guarde as duas chaves: a **do site** (pública) e a **secreta**.

## 3. Configurar

No Apps Script, em **Configurações do projeto**, **Propriedades do script**, inclua:

| Propriedade | Valor |
|---|---|
| `TURNSTILE_SECRETO` | a chave secreta do passo 2 |
| `SITES` | `cmgalvao.github.io` (depois acrescente o domínio, separado por vírgula) |
| `AGENDA_ID` | opcional: só se for usar uma agenda que não seja a principal |

No editor, escolha a função **instalar** e clique em **Executar**. O Google pede autorização. Como o programa é do próprio Bacca, ele aparece como "não verificado": confira que a conta é a certa e siga em **Avançado**.

## 4. Publicar

1. **Implantar**, **Nova implantação**, tipo **App da Web**.
2. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**.
3. Copie o endereço que termina em `/exec`.

**O painel** é esse mesmo endereço, aberto no navegador com a conta do Bacca. Para qualquer outra pessoa ele mostra "Página não encontrada".

Ao mudar o código depois, use **Gerenciar implantações**, **Editar**, **Nova versão**, para o endereço não mudar.

## 5. Avisar o site

No GitHub, em **Settings**, **Secrets and variables**, **Actions**, aba **Variables**, crie:

- `AGENDA_URL`: o endereço `/exec`
- `TURNSTILE_CHAVE`: a chave **do site** (a pública)

Rode a publicação de novo em **Actions**. A faixa "Agenda de demonstração" some e o site passa a usar a agenda real.

## 6. Conferir

- Crie um compromisso no Google e veja se ele aparece como ocupado no site.
- Faça uma reserva pelo site e confirme pelo link do e-mail.
- Faça outra e libere o horário.

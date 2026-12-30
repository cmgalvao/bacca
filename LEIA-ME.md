# Site Bacca Quality Haircare

Site estático, sem dependências para instalar. Só precisa do Node 22 ou mais novo.

- **Ver no computador:** `npm run dev` e abrir <http://localhost:4173/bacca/>
- **Testar as regras da agenda:** `npm test`
- **Homologação:** todo envio para a `main` publica em <https://cmgalvao.github.io/bacca/>
- **Ligar a agenda de verdade:** siga [docs/LIGAR-A-AGENDA.md](docs/LIGAR-A-AGENDA.md)

## Onde mexer

| O quê | Arquivo |
|---|---|
| WhatsApp, endereço, horários, planos, produtos, perguntas | `src/conteudo.mjs` |
| Textos e ordem das páginas | `src/paginas.mjs` |
| Cores, letras e animações | `src/estilos.css` |
| Logotipo | `src/logo.mjs` (arquivos prontos em `publico/img/logo-bacca*`) |
| Agenda no Google e painel | `agenda/` |

A versão oficial só é gerada quando WhatsApp, endereço, horários e agenda estiverem preenchidos. O comando avisa o que falta.

## Decisões desta versão

- **Cores:** vermelho #AB0012 domina, branco nos painéis de leitura, preto #1B1A18 para ações e detalhes.
- **Letra:** Archivo, uma família só, larga e pesada nos títulos. Licença livre (OFL).
- **Fotos de referência** (cadeira, navalha, Mike Tyson, Human Interest) não entraram no site porque são de terceiros.
- **Agenda:** rascunho de expediente (terça a sexta 9h às 12h e 13h30 às 19h, sábado até 17h) e durações (30, 30 e 60 minutos) são suposições. Troque no painel.
- O texto "24 horas" aparece nas perguntas, na página de obrigado e na de privacidade. Se mudar a validade da pré-reserva no painel, mude nesses textos também.

// Dados e textos do site. O que está como null ainda depende do Carlos ou do Bacca:
// em homologação aparece como pendente; a versão oficial não é gerada enquanto faltar.
export const dados = {
  whatsapp: null,          // só números, com 55 e DDD. Ex.: '5555999999999'
  endereco: null,          // { rua: 'Rua ..., 000', bairro: '...', cep: '00000-000' }
  horarioTexto: null,      // [['Terça a sexta', '9h às 19h'], ...]
  instagram: null,         // endereço completo do perfil
  prazoResposta: null,     // Ex.: 'em até 24 horas'
  planos: null,            // [{ nome, preco, inclui: ['...'] }]
  cidade: 'Frederico Westphalen', uf: 'RS',
  agendaUrl: process.env.AGENDA_URL || null,         // endereço /exec do Apps Script
  turnstileChave: process.env.TURNSTILE_CHAVE || null, // chave pública do Turnstile
  ga: process.env.GA_ID || null,
};
export const anos = new Date().getFullYear() - 2015;

export const servicos = [
  { id: 'corte', nome: 'Corte de cabelo', acao: 'Agendar corte', texto: 'Do clássico ao contemporâneo, cortes personalizados que valorizam sua identidade, com técnica, precisão e acabamento.' },
  { id: 'barba', nome: 'Barba', acao: 'Agendar barba', texto: 'Cuidado, alinhamento e definição para uma barba que combina com seu rosto e sua personalidade.' },
  { id: 'cabelo-e-barba', nome: 'Cabelo e barba', acao: 'Agendar cabelo e barba', texto: 'Uma experiência completa de cuidado masculino, unindo estilo, harmonia e atenção aos detalhes.' },
];

// Nomes e medidas como estão nos rótulos.
export const produtos = [
  { img: 'shampoo', nome: 'Shampoo cabelo e barba', medida: '200 ml' },
  { img: 'balm', nome: 'Balm hidratante', medida: '110 g' },
  { img: 'oleo-de-barba', nome: 'Óleo de barba', medida: '30 ml', nota: 'Brilho e maciez' },
  { img: 'grooming', nome: 'Grooming', medida: '200 ml' },
  { img: 'leave-in', nome: 'Leave-in', medida: '250 ml', nota: 'Proteção térmica, controle do frizz e definição dos fios' },
  { img: 'cera-alta-fixacao', nome: 'Cera matte', medida: '80 g', nota: 'Alta fixação' },
  { img: 'cera-brilho', nome: 'Cera brilho', medida: '80 g', nota: 'Alta fixação' },
  { img: 'po-modelador', nome: 'Pó modelador', medida: '10 g', nota: 'Efeito seco' },
];

export const historia = [
  ['2015', 'O começo, em casa', 'A trajetória de Lucas Bacca na barbearia começou em 2015, atendendo em sua própria casa. Movido pela paixão pela profissão, pela dedicação e pela vontade de fazer diferente, transformou seus primeiros atendimentos no início de uma carreira marcada pela autenticidade.'],
  ['Depois', 'A lendária Toca do Urso', 'Com o passar do tempo, deu um importante passo em sua história com a abertura da lendária Toca do Urso, sendo um dos pioneiros em Frederico Westphalen a introduzir um novo conceito de barbearia. Mais do que um lugar para cortar o cabelo e fazer a barba, a proposta era proporcionar uma experiência completa, com rock, chopp, videogame, sinuca e um ambiente descontraído.'],
  ['2025', 'A própria barbearia', 'Em 2025, iniciou um novo capítulo de sua trajetória com a abertura da sua própria barbearia, um espaço que carrega sua identidade, sua experiência e tudo aquilo em que acredita como profissional.'],
];

export const perguntas = [
  ['Preciso agendar?', 'O melhor caminho é reservar antes. Escolha um horário livre aqui no site ou chame o Bacca no WhatsApp.'],
  ['Reservei pelo site. Já está confirmado?', 'Ainda não. O horário fica guardado para você e a confirmação vem do próprio Bacca, pelo WhatsApp. Se ninguém confirmar em 24 horas, ele volta a ficar livre.'],
  ['E se eu precisar remarcar ou cancelar?', 'Avise pelo WhatsApp assim que souber. O horário volta para a agenda e outra pessoa pode aproveitar.'],
  ['Quais serviços o Bacca faz?', 'Corte de cabelo, barba e o atendimento completo de cabelo e barba.'],
  ['Como funcionam os planos mensais?', 'Você mantém cabelo e barba em dia com condições exclusivas para assinantes. O Bacca explica as opções pelo WhatsApp.'],
];

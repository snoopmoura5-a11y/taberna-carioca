// ===== DADOS DA CASA: troque aqui o que estiver com [COLOCAR] =====
const CASA = {
  ddd: '98',
  fone: '970155717',             // 9 7015-5717
  horario: '18h30 às 22h30',
  // só avaliações reais de clientes: [estrelas de 1 a 5, 'o que a pessoa escreveu', 'nome']
  avaliacoes: [],
};
// nome, preço, imagem (pasta i), frase do cartaz, espelhar imagem
const TRAD = [
  ['X-Burguer', 12, 'simples', 'O clássico que abriu a sessão.'],
  ['X-Tudo', 14, 'tudo', 'Todo mundo em cena.'],
  ['X-Tudão', 16, 'tudao', 'A versão do diretor.'],
  ['X-Duplo', 19, 'duplo', 'A sequência que supera o original.'],
  ['Combo Completo', 21, 'combo', 'Sessão completa.'],
  ['Combo Burguer e Fritas', 18, 'bfritas', 'A dupla da noite.'],
];
const LINHA = [
  ['Salada', 14.99, 'salada', 'Leve no começo, forte no final.'],
  ['Arpoador', 15.99, 'bacon', 'Para aplaudir o pôr do sol.'],
  ['Leme', 18.99, 'cebola', 'Onde a praia começa.'],
  ['Ipanema', 20.99, 'especial', 'Bonito de qualquer ângulo.'],
  ['Copacabana', 22.99, 'tudo', 'A estrela do calçadão.', 1],
  ['Leblon', 24.99, 'bacon', 'Final de novela.', 1],
  ['Duplo', 26.99, 'duplo', 'Ação do início ao fim.', 1],
];
const COMBOS = [
  ['Combo Solteiro', 22.5, 'combo', 'Um herói, uma missão.', 1],
  ['Combo Casal', 43.99, 'casal', 'Romance com final feliz.'],
];
const ADIC = [['Blend 100g', 5], ['Queijo coalho', 4], ['Calabresa', 3.5], ['Cebola caramelizada', 3], ['Bacon', 2.5], ['Geleia de pimenta', 1.5], ['Ovo', 2], ['Porção de batata frita', 5]];
// preço null = ainda não informado: aparece [COLOCAR preço] e vai no pedido como "preço a confirmar"
// nome, preço, fotinha (pasta b)
const BEB = [['Coca-Cola lata 350ml', 6, 'coca'], ['Coca-Cola Zero lata 350ml, sem açúcar', 6, 'cocaz'], ['Refri 1L', 10, 'r1l'], ['Refri 2L com açúcar', null, 'r2l'], ['Refri 2L sem açúcar', null, 'r2z']];
// opções de batata frita: nome, preço, fotinha
const BATATA = [['Porção de batata frita', 5, 'batata']];
// fotinhas do que vem em cada combo (pela imagem do cartaz)
const VEM = { combo: ['burger', 'batata', 'coca'], casal: ['burger', 'burger', 'batata', 'coca', 'coca'], bfritas: ['burger', 'batata'] };
// ingredientes (do cardápio no WhatsApp da casa); quem não está aqui aparece [COLOCAR]
const ING = {
  'X-Burguer': 'pão de batata, carne, alface, tomate, queijo, presunto e ovo.',
  'X-Tudo': 'pão de batata, carne, alface, tomate, queijo, presunto, ovo e bacon.',
  'X-Tudão': 'pão de batata, carne, alface, tomate, queijo, presunto, ovo, bacon e calabresa.',
  'X-Duplo': 'pão de batata, 2 carnes, alface, tomate, queijo, presunto, 2 ovos, bacon e calabresa.',
  'Combo Completo': 'pão de batata, carne, alface, tomate, queijo, presunto e ovo, mais fritas e refri de 350ml.',
  'Combo Burguer e Fritas': 'pão de batata, carne, alface, tomate, queijo, presunto, ovo e bacon, mais fritas.',
};
// o que o cliente pode pedir com ou sem; TIRA_GERAL vale para os lanches que ainda não têm ingredientes acima
const TIRA = ['alface', 'tomate', 'queijo', 'presunto', 'ovo', 'bacon', 'calabresa'], TIRA_GERAL = ['alface', 'tomate', 'cebola', 'queijo'];
const MAIS_COMBO = 8;
// posição de cada ingrediente no hambúrguer que abre (não mexer)
const CAMADA = [{"x": 103, "y": 932, "fecha": 0, "alt": 0.879}, {"x": 116, "y": 768, "fecha": 56, "alt": 0.746}, {"x": 112, "y": 656, "fecha": 168, "alt": 0.632}, {"x": 74, "y": 556, "fecha": 222, "alt": 0.534}, {"x": 131, "y": 464, "fecha": 262, "alt": 0.447}, {"x": 157, "y": 324, "fecha": 298, "alt": 0.346}, {"x": 56, "y": 222, "fecha": 394, "alt": 0.268}, {"x": 131, "y": 191, "fecha": 420, "alt": 0.198}, {"x": 107, "y": 70, "fecha": 420, "alt": 0.115}];

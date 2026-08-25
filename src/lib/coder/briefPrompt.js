/**
 * Converte as respostas do assistente de criação num pedido de geração.
 *
 * ────────────────────────────────────────────────────────────────
 * POR QUE O ESTILO VIRA UM CONTRATO, E NÃO UM ADJETIVO
 *
 * Pedir "faça um site moderno" produz sempre a mesma coisa: fonte de sistema,
 * gradiente roxo em fundo branco, três cards centralizados, hero com botão
 * arredondado. É o visual médio da internet, e é o que sai quando o pedido não
 * compromete o modelo com nada.
 *
 * Então cada estilo aqui carrega decisões CONCRETAS — tipografia, estratégia de
 * cor, composição — em vez de um rótulo. O modelo recebe restrição, não elogio.
 * E há uma lista explícita do que NÃO fazer, porque proibir o clichê é mais
 * eficaz que pedir originalidade.
 * ────────────────────────────────────────────────────────────────
 */

export const CATEGORIAS = [
  { id: "clinica", label: "Clínica / Saúde", contexto: "paciente decidindo onde marcar consulta; confiança e clareza de horários pesam mais que efeito visual" },
  { id: "servicos", label: "Serviços locais", contexto: "cliente comparando fornecedores da região; precisa achar preço, área de atendimento e contato rápido" },
  { id: "restaurante", label: "Restaurante / Food", contexto: "a comida é o produto: fotos grandes, menu legível no celular, reserva ou pedido a um toque" },
  { id: "loja", label: "Loja / E-commerce", contexto: "vitrine com produtos, preço visível, caminho curto até o carrinho" },
  { id: "portfolio", label: "Portfólio / Pessoal", contexto: "o trabalho é o argumento; a página existe para dar espaço a ele" },
  { id: "saas", label: "SaaS / Produto digital", contexto: "visitante técnico avaliando se resolve o problema dele; precisa entender a promessa em 5 segundos" },
  { id: "evento", label: "Evento / Landing", contexto: "data, local e inscrição são o conteúdo; urgência é legítima aqui" },
  { id: "institucional", label: "Institucional / Empresa", contexto: "credibilidade, o que a empresa faz, e como falar com ela" },
];

// Cada estilo compromete o gerador com escolhas específicas. As fontes são
// sugestões de FAMÍLIA e caráter — o modelo escolhe dentro do Google Fonts,
// mas fica proibido de cair nas genéricas.
export const ESTILOS = [
  {
    id: "editorial",
    label: "Editorial / Revista",
    contrato: [
      "Tipografia: serifa de display com muito contraste para títulos grandes, sans neutra e estreita para o corpo.",
      "Cor: papel (off-white ou creme) + tinta (quase-preto) e UM acento saturado usado com parcimônia.",
      "Composição: grid de colunas visível, títulos que ocupam a largura, legendas pequenas, muito respiro entre blocos.",
      "Detalhe: filetes finos separando seções, numeração de seções, citações em destaque.",
    ].join(" "),
  },
  {
    id: "minimal",
    label: "Minimalismo radical",
    contrato: [
      "Tipografia: uma família só, dois pesos, tamanhos bem distintos entre título e corpo.",
      "Cor: monocromático com um único ponto de cor em toda a página.",
      "Composição: alinhamento à esquerda, espaço negativo generoso, nada centralizado por padrão.",
      "Detalhe: a elegância vem do espaçamento e do ritmo tipográfico — nada de sombra, nada de gradiente.",
    ].join(" "),
  },
  {
    id: "brutalista",
    label: "Brutalista / Cru",
    contrato: [
      "Tipografia: sans condensada e pesada, caixa alta em títulos, mono no corpo ou em rótulos.",
      "Cor: alto contraste, blocos de cor sólida sem transição, bordas grossas visíveis.",
      "Composição: grid exposto, elementos desalinhados de propósito, sobreposição, nada de canto arredondado.",
      "Detalhe: estados de hover que invertem cor por completo.",
    ].join(" "),
  },
  {
    id: "luxo",
    label: "Luxo / Refinado",
    contrato: [
      "Tipografia: serifa clássica de alta elegância em títulos, com entreletra aberta; sans discreta no corpo.",
      "Cor: base escura profunda ou marfim, metálico contido (dourado dessaturado) como acento.",
      "Composição: simetria intencional, imagens grandes com muito ar em volta, transições lentas.",
      "Detalhe: contenção — o luxo aparece no que foi omitido.",
    ].join(" "),
  },
  {
    id: "organico",
    label: "Orgânico / Natural",
    contrato: [
      "Tipografia: sans humanista de formas arredondadas; títulos em peso médio, nunca ultra-bold.",
      "Cor: terrosos, verdes acinzentados, areia; nada de saturação alta.",
      "Composição: formas curvas (blobs, arcos), seções que se encaixam sem linha reta dura.",
      "Detalhe: textura sutil de ruído no fundo, sombras difusas e amplas.",
    ].join(" "),
  },
  {
    id: "retro",
    label: "Retrô-futurista",
    contrato: [
      "Tipografia: display geométrica dos anos 70/80 em títulos, mono no corpo.",
      "Cor: fundo escuro com neon contido (âmbar, ciano) — dois neons no máximo.",
      "Composição: linhas de grade em perspectiva, molduras, elementos em faixa horizontal.",
      "Detalhe: brilho suave (glow) nos acentos e varredura sutil, sem exagero de scanline.",
    ].join(" "),
  },
  {
    id: "ludico",
    label: "Lúdico / Colorido",
    contrato: [
      "Tipografia: display arredondada e simpática em títulos, sans clara no corpo.",
      "Cor: paleta viva de 3 a 4 cores em blocos, aplicadas com intenção e não distribuídas por igual.",
      "Composição: formas geométricas soltas, rotações leves, cards que reagem ao hover.",
      "Detalhe: micro-animações de entrada em cascata (animation-delay escalonado).",
    ].join(" "),
  },
  {
    id: "industrial",
    label: "Industrial / Técnico",
    contrato: [
      "Tipografia: sans técnica e estreita; mono para dados, códigos e rótulos.",
      "Cor: cinzas de máquina, um alerta em laranja ou amarelo de segurança.",
      "Composição: densidade controlada, tabelas e especificações como conteúdo de primeira classe.",
      "Detalhe: réguas, cotas e rótulos pequenos em caixa alta.",
    ].join(" "),
  },
];

// Proibições. São o que separa um site com identidade do visual médio de IA.
const PROIBICOES = [
  "NÃO use Inter, Roboto, Arial, Helvetica, Open Sans, Lato nem font-family de sistema. Escolha fontes do Google Fonts com caráter próprio e carregue por <link> no index.html.",
  "NÃO use gradiente roxo/violeta sobre fundo branco. É a assinatura visual de site gerado por IA.",
  "NÃO faça o layout padrão de hero centralizado + três cards iguais + rodapé escuro.",
  "NÃO use emoji como ícone de seção.",
  "NÃO deixe texto placeholder (lorem ipsum, 'Sua descrição aqui'): escreva conteúdo real e específico do negócio.",
  // Descoberto testando o prompt: pedir "conteúdo real e específico" faz o
  // modelo INVENTAR especificidade — número de CRO, lista de convênios
  // credenciados, regras de carência, CNPJ. Em demo é inofensivo; no site de um
  // cliente real é publicidade falsa e questão de conselho de classe (CRO/CRM)
  // ou de ANS. E o cliente publica sem notar, porque parece conteúdo legítimo.
  "NÃO invente dado verificável ou regulado: registro profissional (CRO/CRM/OAB), CNPJ, nome de convênio ou seguradora como se fosse credenciado, preço, prazo de garantia, certificação, número de prêmio ou de pacientes atendidos.",
  "Para esses campos use marcador explícito que o dono preenche — por exemplo `[CRO-SP 00000]`, `[convênios: preencher]`, `[a partir de R$ 000]` — e deixe o texto ao redor pronto. Marcador visível é honesto; dado inventado que parece verdadeiro é o oposto.",
];

function estiloPorId(id) {
  return ESTILOS.find((e) => e.id === id) || null;
}
function categoriaPorId(id) {
  return CATEGORIAS.find((c) => c.id === id) || null;
}

/**
 * Monta o pedido a partir das respostas do assistente.
 * `brief`: { nome, categoria, estilo, referencias, logoDataUri, observacoes }
 */
export function montarPromptDoBrief(brief = {}) {
  const nome = String(brief.nome || "").trim() || "o negócio";
  const cat = categoriaPorId(brief.categoria);
  const est = estiloPorId(brief.estilo);

  const linhas = [
    `Crie o site institucional de "${nome}".`,
    "",
    "── CONTEXTO ──",
    cat ? `Segmento: ${cat.label}. Quem visita: ${cat.contexto}.` : "Segmento não informado — escolha um enquadramento e seja consistente com ele.",
  ];

  if (brief.referencias?.trim()) {
    linhas.push(
      `Referências que o cliente citou: ${brief.referencias.trim()}.`,
      "Use-as como direção de SENSAÇÃO e estrutura, não para copiar: o resultado não pode parecer clone de nenhuma delas.",
    );
  }

  if (brief.observacoes?.trim()) {
    linhas.push(`Pedidos específicos do cliente: ${brief.observacoes.trim()}`);
  }

  linhas.push("", "── DIREÇÃO VISUAL (obrigatória) ──");
  if (est) {
    linhas.push(`Estilo escolhido: ${est.label}.`, est.contrato);
  } else {
    linhas.push("Escolha UMA direção estética e comprometa-se com ela até o fim. Meio-termo produz site genérico.");
  }
  linhas.push(
    "Defina a paleta como variáveis CSS no :root e use-as em todo o site — cor solta espalhada pelo código é o que faz a página perder unidade.",
  );

  if (brief.logoDataUri) {
    linhas.push(
      "",
      "── LOGO ──",
      // O logo entra como MÓDULO, e não como arquivo de imagem em public/: o
      // preview resolve a árvore por um VFS que só serve .ts/.tsx/.js/.jsx/.css,
      // então `<img src="/logo.png">` daria 404 dentro do iframe. Como módulo,
      // funciona no preview E no projeto exportado.
      "O logo do cliente já está no projeto em `src/logo.ts`, que exporta a imagem como data URI.",
      'Use assim: `import logo from "./logo";` e depois `<img src={logo} alt="' + nome + '" />`.',
      "NÃO crie outro arquivo de logo e não referencie caminho em public/.",
      "Extraia a paleta do próprio logo e construa o site em volta dela, em vez de escolher cores que competem com ele.",
    );
  }

  linhas.push(
    "",
    "── RESPONSIVO (requisito, não enfeite) ──",
    "Projete primeiro para 360px de largura e depois expanda. Em nenhum momento pode haver rolagem horizontal.",
    "Menu vira navegação de toque no celular. Tabelas e blocos largos rolam dentro do próprio container (overflow-x), nunca empurrando a página.",
    "Área de toque mínima de 44px em qualquer coisa clicável. Nada de texto abaixo de 14px no corpo.",
    "",
    "── CONTEÚDO ──",
    "Escreva textos reais em português do Brasil, específicos deste negócio: o que ele faz, para quem, e o próximo passo.",
    "Inclua as seções que ESTE segmento precisa — não uma lista genérica.",
    "",
    "── O QUE NÃO FAZER ──",
    ...PROIBICOES.map((p) => `- ${p}`),
  );

  return linhas.join("\n");
}

export { PROIBICOES };

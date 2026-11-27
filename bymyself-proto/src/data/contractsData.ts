import { Clause, ContractType, Question, RiskLevel } from '../types';

export const LEASE_QUESTIONS: Question[] = [
  {
    id: 'q1_caucao',
    number: 1,
    clauseId: 'c1',
    clauseTitle: '1. Valor da caução e garantias financeiras',
    text: 'Quanto dinheiro te está a ser exigido como caução ou adiantamento no início do contrato?',
    helpExplanation:
      'A caução é uma quantia entregue ao senhorio para assegurar eventuais danos causados no imóvel durante o arrendamento.',
    helpExample:
      'Exemplo: Se a renda é de 600€ e o senhorio pede 1.800€ a título de garantia, está a exigir o equivalente a 3 rendas de caução.',
    quickOptions: [
      'Pediram-me 3 rendas de caução',
      'Pedem 2 rendas de caução',
      'Apenas 1 renda de caução',
      'Não é pedida qualquer caução',
    ],
    demoScenarioAnswer: 'Pediram-me 3 rendas de caução',
  },
  {
    id: 'q2_animais',
    number: 2,
    clauseId: 'c2',
    clauseTitle: '2. Cláusula de animais de estimação',
    text: 'O que estipula o contrato relativamente à presença de animais de companhia na habitação?',
    helpExplanation:
      'Verifica se o contrato inclui restrições totais ou parciais à permanência de animais domésticos.',
    helpExample:
      'Exemplo: Uma cláusula que mencione "É terminantemente proibida a entrada ou permanência de qualquer animal de estimação na fração".',
    quickOptions: [
      'Proibição total de qualquer animal',
      'Permite com autorização escrita',
      'Não refere nada sobre animais',
      'Permite animais de pequeno porte',
    ],
    demoScenarioAnswer: 'Proibição total de qualquer animal',
  },
  {
    id: 'q3_obras',
    number: 3,
    clauseId: 'c3',
    clauseTitle: '3. Obras e conservação do imóvel',
    text: 'De quem é a responsabilidade pelas obras de reparação e conservação ordinária do apartamento?',
    helpExplanation:
      'Regula quem deve pagar reparações de canalizações, avarias na estrutura, esquentadores e conservação geral do prédio.',
    helpExample:
      'Exemplo: O contrato ditar que "Quaisquer obras de conservação, reparação ou manutenção correrão por conta e encargo exclusivo do arrendatário".',
    quickOptions: [
      'Obras de conservação ficam todas a cargo do inquilino',
      'Senhorio faz reparações graves e eu as pequenas',
      'O senhorio assume a totalidade das reparações',
      'O contrato não esclarece quem faz obras',
    ],
    demoScenarioAnswer: 'Obras de conservação ficam todas a cargo do inquilino',
  },
  {
    id: 'q4_pagamento',
    number: 4,
    clauseId: 'c4',
    clauseTitle: '4. Prazo de liquidação da renda',
    text: 'Até que dia do mês deve ser efetuado o pagamento da renda?',
    helpExplanation:
      'Determina a data limite para efetuar a transferência bancária mensal sem incorrer em atraso.',
    helpExample:
      'Exemplo: O contrato prever que "A renda deve ser liquidada pontualmente até ao dia 8 do mês a que respeita".',
    quickOptions: [
      'Renda paga até ao dia 8 de cada mês',
      'Renda paga impreterivelmente no dia 1',
      'Renda paga até ao dia 5 de cada mês',
      'Renda paga até ao dia 20 de cada mês',
    ],
    demoScenarioAnswer: 'Renda paga até ao dia 8 de cada mês',
  },
  {
    id: 'q5_arrecadacao',
    number: 5,
    clauseId: 'c5',
    clauseTitle: '5. Uso de arrecadação ou espaços anexos',
    text: 'Ficou prometido algum espaço anexo (arrecadação, sótão, lugar de garagem)? O que diz o contrato escrito?',
    helpExplanation:
      'Avalia se as áreas de arrumo prometidas pelo senhorio durante a visita estão formalizadas por escrito no contrato.',
    helpExample:
      'Exemplo: O senhorio dizer "podes usar a arrecadação do piso -1, depois acertamos isso de boca", sem nada constar das cláusulas.',
    quickOptions: [
      'Uso de arrecadação "a combinar verbalmente"',
      'A arrecadação está descrita formalmente no contrato',
      'Não há arrecadação nem espaços anexos',
      'Arrecadação partilhada sem chave própria',
    ],
    demoScenarioAnswer: 'Uso de arrecadação "a combinar verbalmente"',
  },
];

export const WORK_QUESTIONS: Question[] = [
  {
    id: 'wq1_experiencia',
    number: 1,
    clauseId: 'wc1',
    clauseTitle: '1. Duração do período experimental',
    text: 'Qual é a duração estipulada para o período experimental no teu contrato de trabalho?',
    helpExplanation:
      'O período experimental corresponde ao tempo inicial durante o qual qualquer uma das partes pode rescindir o contrato sem aviso prévio ou indemnização.',
    helpExample: 'Exemplo: "O trabalhador fica sujeito a um período experimental de 180 dias."',
    quickOptions: [
      'Período experimental de 180 dias',
      'Período experimental de 90 dias',
      'Período experimental de 30 dias',
      'Sem período experimental',
    ],
    demoScenarioAnswer: 'Período experimental de 180 dias',
  },
  {
    id: 'wq2_isencao',
    number: 2,
    clauseId: 'wc2',
    clauseTitle: '2. Isenção de horário de trabalho',
    text: 'O contrato prevê cláusula de isenção de horário de trabalho sem menção expressa a compensação remuneratória?',
    helpExplanation:
      'A isenção de horário permite flexibilidade, mas por norma confere direito a um suplemento remuneratório mensal.',
    helpExample: 'Exemplo: Cláusula a indicar "O trabalhador presta serviço com total isenção de horário sem retribuição especial."',
    quickOptions: [
      'Isenção total sem qualquer compensação adicional',
      'Isenção de horário com subsídio de isenção discriminado',
      'Horário rígido de 40 horas semanais',
      'Trabalho por turnos rotativos',
    ],
    demoScenarioAnswer: 'Isenção total sem qualquer compensação adicional',
  },
  {
    id: 'wq3_concorrencia',
    number: 3,
    clauseId: 'wc3',
    clauseTitle: '3. Cláusula de não-concorrência pós-laboral',
    text: 'Existe alguma proibição de exercer funções no mesmo setor após a cessação do contrato?',
    helpExplanation:
      'Pactos de não-concorrência requerem limites temporais claros e compensação adequada.',
    helpExample: 'Exemplo: "O trabalhador fica proibido de exercer atividade na área durante 12 meses após sair da empresa, sem qualquer pagamento adicional."',
    quickOptions: [
      'Proibição de trabalhar na área por 1 ano sem compensação',
      'Não existe qualquer pacto de não-concorrência',
      'Existe proibição com compensação mensal estipulada',
      'Apenas obrigação de sigilo profissional',
    ],
    demoScenarioAnswer: 'Proibição de trabalhar na área por 1 ano sem compensação',
  },
];

function extractDay(text: string): number | null {
  const norm = text.toLowerCase();
  if (
    norm.includes('não sei') ||
    norm.includes('nao sei') ||
    norm.includes('desconheço') ||
    norm.includes('desconheco') ||
    norm.includes('não tenho a certeza') ||
    norm.includes('nao tenho a certeza')
  ) {
    return null;
  }

  // Check digits (1 to 31)
  const digitMatch = norm.match(/\b([1-9]|[12][0-9]|3[01])\b/);
  if (digitMatch) {
    return parseInt(digitMatch[1], 10);
  }

  // Check words
  const wordDays: Record<string, number> = {
    primeiro: 1,
    um: 1,
    segundo: 2,
    dois: 2,
    terceiro: 3,
    três: 3,
    tres: 3,
    quarto: 4,
    quatro: 4,
    quinto: 5,
    cinco: 5,
    sexto: 6,
    seis: 6,
    sétimo: 7,
    setimo: 7,
    sete: 7,
    oitavo: 8,
    oito: 8,
    nono: 9,
    nove: 9,
    décimo: 10,
    decimo: 10,
    dez: 10,
    onze: 11,
    doze: 12,
    treze: 13,
    catorze: 14,
    quatorze: 14,
    quinze: 15,
    dezasseis: 16,
    dezesseis: 16,
    dezassete: 17,
    dezessete: 17,
    dezoito: 18,
    dezanove: 19,
    dezenove: 19,
    vinte: 20,
    trinta: 30,
    'trinta e um': 31,
  };

  for (const [word, val] of Object.entries(wordDays)) {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    if (regex.test(norm)) {
      return val;
    }
  }

  return null;
}

function evaluateCaucao(ans: string): {
  riskLevel: RiskLevel;
  riskLabel: string;
  explanation: string;
  legalReference: string;
} {
  const norm = ans.toLowerCase();

  // Caso desconhecido ou "não sei"
  if (
    norm.includes('não sei') ||
    norm.includes('nao sei') ||
    norm.includes('desconheço') ||
    norm.includes('desconheco') ||
    norm.includes('não tenho a certeza') ||
    norm.includes('nao tenho a certeza')
  ) {
    return {
      riskLevel: 'sem_fundamento',
      riskLabel: 'Sem fundamento suficiente',
      explanation:
        'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
      legalReference: 'Sem referência disponível na base legal de demonstração',
    };
  }

  // 3 ou mais rendas -> vermelho
  if (
    norm.includes('3') ||
    norm.includes('três') ||
    norm.includes('tres') ||
    norm.includes('4') ||
    norm.includes('quatro') ||
    norm.includes('5') ||
    norm.includes('cinco') ||
    norm.includes('6') ||
    norm.includes('seis')
  ) {
    return {
      riskLevel: 'vermelho',
      riskLabel: 'Muito grave',
      explanation:
        'Segundo a base legal de demonstração, este valor de caução está acima do recomendado para o início do contrato.',
      legalReference: 'Referência de demonstração A1',
    };
  }

  // 1, 2 ou sem caução -> verde
  if (
    norm.includes('2') ||
    norm.includes('duas') ||
    norm.includes('dois') ||
    norm.includes('1') ||
    norm.includes('uma') ||
    norm.includes('um') ||
    norm.includes('não é pedida') ||
    norm.includes('nao e pedida') ||
    norm.includes('não pedem') ||
    norm.includes('nao pedem') ||
    norm.includes('nenhuma') ||
    norm.includes('sem caução') ||
    norm.includes('sem caucao')
  ) {
    return {
      riskLevel: 'verde',
      riskLabel: 'Seguro',
      explanation:
        'Segundo a base legal de demonstração, o valor de caução proposto encontra-se dentro do recomendado.',
      legalReference: 'Referência de demonstração A1',
    };
  }

  // Não corresponde a nenhum caso conhecido
  return {
    riskLevel: 'sem_fundamento',
    riskLabel: 'Sem fundamento suficiente',
    explanation:
      'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
    legalReference: 'Sem referência disponível na base legal de demonstração',
  };
}

function evaluateAnimais(ans: string): {
  riskLevel: RiskLevel;
  riskLabel: string;
  explanation: string;
  legalReference: string;
} {
  const norm = ans.toLowerCase();

  if (
    norm.includes('não sei') ||
    norm.includes('nao sei') ||
    norm.includes('desconheço') ||
    norm.includes('desconheco') ||
    norm.includes('não tenho a certeza') ||
    norm.includes('nao tenho a certeza')
  ) {
    return {
      riskLevel: 'sem_fundamento',
      riskLabel: 'Sem fundamento suficiente',
      explanation:
        'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
      legalReference: 'Sem referência disponível na base legal de demonstração',
    };
  }

  if (
    norm.includes('proibi') ||
    norm.includes('vedad') ||
    norm.includes('não permite') ||
    norm.includes('nao permite') ||
    norm.includes('nenhum animal') ||
    norm.includes('proibido') ||
    norm.includes('não autoriza') ||
    norm.includes('nao autoriza')
  ) {
    return {
      riskLevel: 'amarelo',
      riskLabel: 'Problema leve',
      explanation:
        'Segundo a base legal de demonstração, proibições genéricas e absolutas não são recomendadas, devendo prever-se a salvaguarda de uma posse responsável.',
      legalReference: 'Referência de demonstração A2',
    };
  }

  if (
    norm.includes('permite') ||
    norm.includes('autoriza') ||
    norm.includes('não refere') ||
    norm.includes('nao refere') ||
    norm.includes('pequeno porte') ||
    norm.includes('posso ter') ||
    norm.includes('aceita')
  ) {
    return {
      riskLevel: 'verde',
      riskLabel: 'Seguro',
      explanation:
        'Segundo a base legal de demonstração, a redação encontra-se alinhada com as recomendações de posse responsável.',
      legalReference: 'Referência de demonstração A2',
    };
  }

  return {
    riskLevel: 'sem_fundamento',
    riskLabel: 'Sem fundamento suficiente',
    explanation:
      'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
    legalReference: 'Sem referência disponível na base legal de demonstração',
  };
}

function evaluateObras(ans: string): {
  riskLevel: RiskLevel;
  riskLabel: string;
  explanation: string;
  legalReference: string;
} {
  const norm = ans.toLowerCase();

  if (
    norm.includes('não sei') ||
    norm.includes('nao sei') ||
    norm.includes('desconheço') ||
    norm.includes('desconheco') ||
    norm.includes('não tenho a certeza') ||
    norm.includes('nao tenho a certeza') ||
    norm.includes('não esclarece') ||
    norm.includes('nao esclarece')
  ) {
    return {
      riskLevel: 'sem_fundamento',
      riskLabel: 'Sem fundamento suficiente',
      explanation:
        'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
      legalReference: 'Sem referência disponível na base legal de demonstração',
    };
  }

  if (
    norm.includes('todas a cargo do inquilino') ||
    norm.includes('cargo do inquilino') ||
    norm.includes('inquilino') ||
    norm.includes('meu cargo') ||
    norm.includes('minha conta') ||
    norm.includes('eu pago')
  ) {
    return {
      riskLevel: 'vermelho',
      riskLabel: 'Muito grave',
      explanation:
        'Segundo a base legal de demonstração, transferir integralmente as obras de conservação para o inquilino está acima do recomendado, cabendo as intervenções estruturais ao proprietário.',
      legalReference: 'Referência de demonstração A3',
    };
  }

  if (
    norm.includes('senhorio assume') ||
    norm.includes('senhorio faz') ||
    norm.includes('proprietário') ||
    norm.includes('proprietario') ||
    norm.includes('reparações graves e eu as pequenas') ||
    norm.includes('pequenas')
  ) {
    return {
      riskLevel: 'verde',
      riskLabel: 'Seguro',
      explanation:
        'Segundo a base legal de demonstração, a repartição de encargos salvaguarda as responsabilidades recomendadas para o proprietário.',
      legalReference: 'Referência de demonstração A3',
    };
  }

  return {
    riskLevel: 'sem_fundamento',
    riskLabel: 'Sem fundamento suficiente',
    explanation:
      'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
    legalReference: 'Sem referência disponível na base legal de demonstração',
  };
}

function evaluateRenda(ans: string): {
  riskLevel: RiskLevel;
  riskLabel: string;
  explanation: string;
  legalReference: string;
} {
  const day = extractDay(ans);

  if (day === null) {
    return {
      riskLevel: 'sem_fundamento',
      riskLabel: 'Sem fundamento suficiente',
      explanation:
        'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
      legalReference: 'Sem referência disponível na base legal de demonstração',
    };
  }

  if (day <= 8) {
    return {
      riskLevel: 'verde',
      riskLabel: 'Seguro',
      explanation:
        'Segundo a base legal de demonstração, o prazo de liquidação até ao dia 8 situa-se dentro do período recomendado para pagamento.',
      legalReference: 'Referência de demonstração A4',
    };
  } else {
    return {
      riskLevel: 'amarelo',
      riskLabel: 'Problema leve',
      explanation:
        'Segundo a base legal de demonstração, o prazo de liquidação fixado para um dia posterior ao dia 8 do mês ultrapassa o prazo recomendado.',
      legalReference: 'Referência de demonstração A4',
    };
  }
}

function evaluateArrecadacao(ans: string): {
  riskLevel: RiskLevel;
  riskLabel: string;
  explanation: string;
  legalReference: string;
} {
  const norm = ans.toLowerCase();

  if (
    norm.includes('não sei') ||
    norm.includes('nao sei') ||
    norm.includes('desconheço') ||
    norm.includes('desconheco') ||
    norm.includes('não tenho a certeza') ||
    norm.includes('nao tenho a certeza')
  ) {
    return {
      riskLevel: 'sem_fundamento',
      riskLabel: 'Sem fundamento suficiente',
      explanation:
        'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
      legalReference: 'Sem referência disponível na base legal de demonstração',
    };
  }

  if (
    norm.includes('verbal') ||
    norm.includes('de boca') ||
    norm.includes('a combinar') ||
    norm.includes('sem chave')
  ) {
    return {
      riskLevel: 'sem_fundamento',
      riskLabel: 'Sem fundamento suficiente',
      explanation:
        'A base legal de demonstração não cobre acordos verbais sobre espaços anexos. Recomenda-se solicitar que a arrecadação fique expressamente descrita no contrato escrito.',
      legalReference: 'Sem referência disponível na base legal de demonstração',
    };
  }

  if (
    norm.includes('escrita') ||
    norm.includes('escrito') ||
    norm.includes('formal') ||
    norm.includes('descrita') ||
    norm.includes('incluída') ||
    norm.includes('incluida')
  ) {
    return {
      riskLevel: 'verde',
      riskLabel: 'Seguro',
      explanation:
        'A arrecadação passou a estar discriminada no documento escrito. Segundo a base legal de demonstração, este registo formal cumpre o recomendado.',
      legalReference: 'Referência de demonstração A5',
    };
  }

  if (
    norm.includes('não há') ||
    norm.includes('nao ha') ||
    norm.includes('sem arrecadação') ||
    norm.includes('sem arrecadacao')
  ) {
    return {
      riskLevel: 'verde',
      riskLabel: 'Seguro',
      explanation:
        'Não existindo espaços anexos prometidos nem previstos, não há desconformidades a assinalar.',
      legalReference: 'Referência de demonstração A5',
    };
  }

  return {
    riskLevel: 'sem_fundamento',
    riskLabel: 'Sem fundamento suficiente',
    explanation:
      'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
    legalReference: 'Sem referência disponível na base legal de demonstração',
  };
}

export function getClauseTheme(clauseId: string): string {
  switch (clauseId) {
    case 'c1':
      return 'Caução';
    case 'c2':
      return 'Animais';
    case 'c3':
      return 'Obras';
    case 'c4':
      return 'Renda';
    case 'c5':
      return 'Arrecadação';
    case 'wc1':
      return 'Período experimental';
    case 'wc2':
      return 'Isenção de horário';
    case 'wc3':
      return 'Não-concorrência';
    default:
      return 'Cláusula';
  }
}

export function formatClauseTitle(clauseId: string, answer: string): string {
  const theme = getClauseTheme(clauseId);
  let cleaned = answer.trim();

  // If already starts with "Theme:", e.g. "Renda: ...", avoid duplicate prefix
  const themePrefixRegex = new RegExp(`^${theme}\\s*:\\s*`, 'i');
  if (themePrefixRegex.test(cleaned)) {
    cleaned = cleaned.replace(themePrefixRegex, '');
    return `${theme}: ${cleaned}`;
  }

  // If answer begins with the theme word followed by a space (e.g. "Renda paga até ao dia 20 de cada mês")
  // strip the leading "Renda " so the result is "Renda: paga até ao dia 20 de cada mês"
  const themeWordRegex = new RegExp(`^${theme}\\s+`, 'i');
  if (themeWordRegex.test(cleaned)) {
    cleaned = cleaned.replace(themeWordRegex, '');
  }

  return `${theme}: ${cleaned}`;
}

/**
 * Avalia as respostas do utilizador e constrói o relatório com as 5 cláusulas do cenário de arrendamento.
 */
export function evaluateLeaseResponses(userAnswers: Record<string, string>): Clause[] {
  const ans1 = userAnswers['q1_caucao'] || 'Pediram-me 3 rendas de caução';
  const c1 = evaluateCaucao(ans1);

  const ans2 = userAnswers['q2_animais'] || 'Proibição total de qualquer animal';
  const c2 = evaluateAnimais(ans2);

  const ans3 = userAnswers['q3_obras'] || 'Obras de conservação ficam todas a cargo do inquilino';
  const c3 = evaluateObras(ans3);

  const ans4 = userAnswers['q4_pagamento'] || 'Renda paga até ao dia 8 de cada mês';
  const c4 = evaluateRenda(ans4);

  const ans5 = userAnswers['q5_arrecadacao'] || 'Uso de arrecadação "a combinar verbalmente"';
  const c5 = evaluateArrecadacao(ans5);

  return [
    {
      id: 'c1',
      orderNumber: 1,
      title: formatClauseTitle('c1', ans1),
      userResponse: ans1,
      riskLevel: c1.riskLevel,
      riskLabel: c1.riskLabel,
      explanation: c1.explanation,
      legalReference: c1.legalReference,
      excluded: false,
    },
    {
      id: 'c2',
      orderNumber: 2,
      title: formatClauseTitle('c2', ans2),
      userResponse: ans2,
      riskLevel: c2.riskLevel,
      riskLabel: c2.riskLabel,
      explanation: c2.explanation,
      legalReference: c2.legalReference,
      excluded: false,
    },
    {
      id: 'c3',
      orderNumber: 3,
      title: formatClauseTitle('c3', ans3),
      userResponse: ans3,
      riskLevel: c3.riskLevel,
      riskLabel: c3.riskLabel,
      explanation: c3.explanation,
      legalReference: c3.legalReference,
      excluded: false,
    },
    {
      id: 'c4',
      orderNumber: 4,
      title: formatClauseTitle('c4', ans4),
      userResponse: ans4,
      riskLevel: c4.riskLevel,
      riskLabel: c4.riskLabel,
      explanation: c4.explanation,
      legalReference: c4.legalReference,
      excluded: false,
    },
    {
      id: 'c5',
      orderNumber: 5,
      title: formatClauseTitle('c5', ans5),
      userResponse: ans5,
      riskLevel: c5.riskLevel,
      riskLabel: c5.riskLabel,
      explanation: c5.explanation,
      legalReference: c5.legalReference,
      excluded: false,
    },
  ];
}

export function evaluateWorkResponses(userAnswers: Record<string, string>): Clause[] {
  const ans1 = userAnswers['wq1_experiencia'] || 'Período experimental de 180 dias';
  const ans2 = userAnswers['wq2_isencao'] || 'Isenção total sem qualquer compensação adicional';
  const ans3 = userAnswers['wq3_concorrencia'] || 'Proibição de trabalhar na área por 1 ano sem compensação';

  const checkUnknown = (txt: string) => {
    const l = txt.toLowerCase();
    return (
      l.includes('não sei') ||
      l.includes('nao sei') ||
      l.includes('desconheço') ||
      l.includes('desconheco') ||
      l.includes('não tenho a certeza') ||
      l.includes('nao tenho a certeza')
    );
  };

  const c1Unknown = checkUnknown(ans1);
  const c2Unknown = checkUnknown(ans2);
  const c3Unknown = checkUnknown(ans3);

  return [
    {
      id: 'wc1',
      orderNumber: 1,
      title: formatClauseTitle('wc1', ans1),
      userResponse: ans1,
      riskLevel: c1Unknown ? 'sem_fundamento' : 'amarelo',
      riskLabel: c1Unknown ? 'Sem fundamento suficiente' : 'Problema leve',
      explanation: c1Unknown
        ? 'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.'
        : 'Segundo a base legal de demonstração, esta duração de período experimental está acima do recomendado para a generalidade das funções.',
      legalReference: c1Unknown
        ? 'Sem referência disponível na base legal de demonstração'
        : 'Referência de demonstração T1',
      excluded: false,
    },
    {
      id: 'wc2',
      orderNumber: 2,
      title: formatClauseTitle('wc2', ans2),
      userResponse: ans2,
      riskLevel: c2Unknown ? 'sem_fundamento' : 'vermelho',
      riskLabel: c2Unknown ? 'Sem fundamento suficiente' : 'Muito grave',
      explanation: c2Unknown
        ? 'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.'
        : 'Segundo a base legal de demonstração, a prestação de trabalho com isenção de horário sem compensação associada está em desconformidade com o recomendado.',
      legalReference: c2Unknown
        ? 'Sem referência disponível na base legal de demonstração'
        : 'Referência de demonstração T2',
      excluded: false,
    },
    {
      id: 'wc3',
      orderNumber: 3,
      title: formatClauseTitle('wc3', ans3),
      userResponse: ans3,
      riskLevel: c3Unknown ? 'sem_fundamento' : 'vermelho',
      riskLabel: c3Unknown ? 'Sem fundamento suficiente' : 'Muito grave',
      explanation: c3Unknown
        ? 'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.'
        : 'Segundo a base legal de demonstração, a restrição de atividade profissional sem compensação correspondente não cumpre os requisitos recomendados.',
      legalReference: c3Unknown
        ? 'Sem referência disponível na base legal de demonstração'
        : 'Referência de demonstração T3',
      excluded: false,
    },
  ];
}

/**
 * Reavaliação de cláusula.
 * Atualiza o título com a nova informação facultada pelo utilizador, o nível de risco e a explicação.
 */
export function reevaluateClause(clause: Clause, additionalInfo: string): Clause {
  const info = additionalInfo.trim();
  const text = info.toLowerCase();
  const formattedTitle = formatClauseTitle(clause.id, info);

  // Caso desconhecido ou "não sei"
  if (
    text.includes('não sei') ||
    text.includes('nao sei') ||
    text.includes('desconheço') ||
    text.includes('desconheco') ||
    text.includes('não tenho a certeza') ||
    text.includes('nao tenho a certeza')
  ) {
    return {
      ...clause,
      title: formattedTitle,
      riskLevel: 'sem_fundamento',
      riskLabel: 'Sem fundamento suficiente',
      explanation:
        'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
      legalReference: 'Sem referência disponível na base legal de demonstração',
      reevaluated: true,
      originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
      reevaluationNote: info,
    };
  }

  // Cláusula 1 (Caução)
  if (clause.id === 'c1') {
    // 2, 1 ou redução -> verde
    if (
      text.includes('2') ||
      text.includes('duas') ||
      text.includes('dois') ||
      text.includes('1') ||
      text.includes('uma') ||
      text.includes('um') ||
      text.includes('baixou') ||
      text.includes('aceitou') ||
      text.includes('redução') ||
      text.includes('reducao') ||
      text.includes('moderado')
    ) {
      return {
        ...clause,
        title: formattedTitle,
        riskLevel: 'verde',
        riskLabel: 'Seguro',
        explanation:
          'Com a confirmação de redução para um montante mais moderado, segundo a base legal de demonstração, a exigência passa a estar dentro do recomendado.',
        legalReference: 'Referência de demonstração A1',
        reevaluated: true,
        originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
        reevaluationNote: info,
      };
    }
    // 3 ou mais -> vermelho
    if (
      text.includes('3') ||
      text.includes('três') ||
      text.includes('tres') ||
      text.includes('4') ||
      text.includes('quatro')
    ) {
      return {
        ...clause,
        title: formattedTitle,
        riskLevel: 'vermelho',
        riskLabel: 'Muito grave',
        explanation:
          'Segundo a base legal de demonstração, este valor de caução está acima do recomendado para o início do contrato.',
        legalReference: 'Referência de demonstração A1',
        reevaluated: true,
        originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
        reevaluationNote: info,
      };
    }
  }

  // Cláusula 2 (Animais)
  if (clause.id === 'c2') {
    if (
      text.includes('autorizou') ||
      text.includes('permite') ||
      text.includes('anexo') ||
      text.includes('registo') ||
      text.includes('aceita')
    ) {
      return {
        ...clause,
        title: formattedTitle,
        riskLevel: 'verde',
        riskLabel: 'Seguro',
        explanation:
          'Havendo autorização expressa documentada para a guarda do animal doméstico, segundo a base legal de demonstração, a situação cumpre as boas práticas recomendadas.',
        legalReference: 'Referência de demonstração A2',
        reevaluated: true,
        originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
        reevaluationNote: info,
      };
    }
    if (
      text.includes('proíbe') ||
      text.includes('proibe') ||
      text.includes('não permite') ||
      text.includes('nao permite')
    ) {
      return {
        ...clause,
        title: formattedTitle,
        riskLevel: 'amarelo',
        riskLabel: 'Problema leve',
        explanation:
          'Segundo a base legal de demonstração, proibições genéricas e absolutas não são recomendadas, devendo prever-se a salvaguarda de uma posse responsável.',
        legalReference: 'Referência de demonstração A2',
        reevaluated: true,
        originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
        reevaluationNote: info,
      };
    }
  }

  // Cláusula 3 (Obras)
  if (clause.id === 'c3') {
    if (
      text.includes('pequenas') ||
      text.includes('lâmpadas') ||
      text.includes('lampadas') ||
      text.includes('senhorio assume') ||
      text.includes('estruturais') ||
      text.includes('proprietário') ||
      text.includes('proprietario')
    ) {
      return {
        ...clause,
        title: formattedTitle,
        riskLevel: 'verde',
        riskLabel: 'Seguro',
        explanation:
          'Esclarecido que as obras estruturais e ordinárias permanecem a cargo do proprietário, segundo a base legal de demonstração, o enquadramento passa a estar de acordo com o recomendado.',
        legalReference: 'Referência de demonstração A3',
        reevaluated: true,
        originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
        reevaluationNote: info,
      };
    }
    if (
      text.includes('inquilino') ||
      text.includes('meu cargo') ||
      text.includes('minha conta') ||
      text.includes('todas as obras')
    ) {
      return {
        ...clause,
        title: formattedTitle,
        riskLevel: 'vermelho',
        riskLabel: 'Muito grave',
        explanation:
          'Segundo a base legal de demonstração, transferir integralmente as obras de conservação para o inquilino está acima do recomendado, cabendo as intervenções estruturais ao proprietário.',
        legalReference: 'Referência de demonstração A3',
        reevaluated: true,
        originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
        reevaluationNote: info,
      };
    }
  }

  // Cláusula 4 (Renda)
  if (clause.id === 'c4') {
    const day = extractDay(info);
    if (day !== null) {
      if (day <= 8) {
        return {
          ...clause,
          title: formattedTitle,
          riskLevel: 'verde',
          riskLabel: 'Seguro',
          explanation:
            'Segundo a base legal de demonstração, o prazo de liquidação até ao dia 8 situa-se dentro do período recomendado para pagamento.',
          legalReference: 'Referência de demonstração A4',
          reevaluated: true,
          originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
          reevaluationNote: info,
        };
      } else {
        return {
          ...clause,
          title: formattedTitle,
          riskLevel: 'amarelo',
          riskLabel: 'Problema leve',
          explanation:
            'Segundo a base legal de demonstração, o prazo de liquidação fixado para um dia posterior ao dia 8 do mês ultrapassa o prazo recomendado.',
          legalReference: 'Referência de demonstração A4',
          reevaluated: true,
          originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
          reevaluationNote: info,
        };
      }
    }
  }

  // Cláusula 5 (Arrecadação)
  if (clause.id === 'c5') {
    if (
      text.includes('escrito') ||
      text.includes('escrita') ||
      text.includes('anexo') ||
      text.includes('contrato') ||
      text.includes('incluída') ||
      text.includes('incluida')
    ) {
      return {
        ...clause,
        title: formattedTitle,
        riskLevel: 'verde',
        riskLabel: 'Seguro',
        explanation:
          'A arrecadação passou a estar discriminada no documento escrito. Segundo a base legal de demonstração, este registo formal cumpre o recomendado.',
        legalReference: 'Referência de demonstração A5',
        reevaluated: true,
        originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
        reevaluationNote: info,
      };
    }
    if (text.includes('verbal') || text.includes('de boca') || text.includes('a combinar')) {
      return {
        ...clause,
        title: formattedTitle,
        riskLevel: 'sem_fundamento',
        riskLabel: 'Sem fundamento suficiente',
        explanation:
          'A base legal de demonstração não cobre acordos verbais sobre espaços anexos. Recomenda-se solicitar que a arrecadação fique expressamente descrita no contrato escrito.',
        legalReference: 'Sem referência disponível na base legal de demonstração',
        reevaluated: true,
        originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
        reevaluationNote: info,
      };
    }
  }

  // Se a informação não corresponde a nenhum caso conhecido -> sem fundamento suficiente
  return {
    ...clause,
    title: formattedTitle,
    riskLevel: 'sem_fundamento',
    riskLabel: 'Sem fundamento suficiente',
    explanation:
      'Não temos informação suficiente para avaliar esta cláusula. Sugerimos pedir uma reavaliação com mais detalhe.',
    legalReference: 'Sem referência disponível na base legal de demonstração',
    reevaluated: true,
    originalRiskLevel: clause.originalRiskLevel || clause.riskLevel,
    reevaluationNote: info,
  };
}

/**
 * Geração de minuta em formato Email ou Mensagem.
 */
export function generateDraftContent(
  contractType: ContractType,
  selectedClauses: Clause[],
  format: 'email' | 'mensagem'
): string {
  const clauseNegotiations: string[] = [];

  selectedClauses.forEach((c) => {
    if (c.id === 'c1' || c.title.toLowerCase().includes('caução')) {
      clauseNegotiations.push(
        '- Caução: Em relação ao montante de caução solicitado, gostaria de propor uma redução para um valor mais moderado, em linha com o recomendado pela base legal de demonstração.'
      );
    } else if (c.id === 'c2' || c.title.toLowerCase().includes('animais')) {
      clauseNegotiations.push(
        '- Animais de Estimação: Gostaria de propor a previsão de autorização para animais de companhia com posse responsável, assegurando o respeito pelo sossego do edifício, de acordo com o recomendado pela base legal de demonstração.'
      );
    } else if (c.id === 'c3' || c.title.toLowerCase().includes('obras')) {
      clauseNegotiations.push(
        '- Obras e Conservação: Solicito que fique clarificado no contrato que as obras de conservação estrutural cabem ao senhorio, ficando ao meu encargo apenas as pequenas reparações de uso diário, conforme recomendado pela base legal de demonstração.'
      );
    } else if (c.id === 'c5' || c.title.toLowerCase().includes('arrecadação')) {
      clauseNegotiations.push(
        '- Uso da Arrecadação: Para segurança e clareza de ambas as partes, gostaria que a utilização da arrecadação ficasse formalmente identificada e incluída no texto do contrato, conforme recomendado pela base legal de demonstração.'
      );
    } else {
      clauseNegotiations.push(
        `- ${c.title}: Proponho a revisão da cláusula para clarificar as condições e adequá-las ao equilíbrio mútuo das partes, segundo o recomendado pela base legal de demonstração.`
      );
    }
  });

  if (format === 'email') {
    return `Assunto: Proposta de Ajuste às Cláusulas do Contrato de Arrendamento

Exmo(a). Senhor(a),

Agradeço desde já a confiança e o envio da proposta para o arrendamento do imóvel, o qual é do meu maior interesse habitar.

Após leitura cuidada das condições propostas, gostaria de submeter à vossa consideração alguns pequenos ajustes contratuais, no intuito de assegurarmos um enquadramento equilibrado e em conformidade com as boas práticas recomendadas pela base legal de demonstração:

${clauseNegotiations.join('\n\n')}

Estou inteiramente disponível para esclarecer qualquer pormenor e proceder à assinatura do contrato com estas pequenas atualizações.

Com os melhores cumprimentos,
Tiago`;
  } else {
    return `Olá! Muito obrigado pela proposta de arrendamento do apartamento. Estou muito entusiasmado com a casa!

Revendo a minuta com calma, gostava de pedir apenas o vosso acordo para acertarmos estes pontos no texto final, de acordo com as boas práticas recomendadas pela base legal de demonstração:

${clauseNegotiations.join('\n\n')}

Acham que podemos afinar estas cláusulas antes de assinar? Muito obrigado pela compreensão e disponibilidade!`;
  }
}

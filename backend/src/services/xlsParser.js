const XLSX = require('xlsx');

const MAPA_COLUNAS = {
  'N° Orçamento': 'numero_orcamento',
  'Dentista': 'dentista',
  'Paciente': 'nome',
  'CPF': 'cpf',
  'Data Nascimento': 'data_nascimento',
  'Telefone': 'telefone',
  'Celular': 'celular',
  'CEP': 'cep',
  'Dt. Orçamento': 'dt_orcamento',
  'Dt. Simulação': 'dt_simulacao',
  'Indicação': 'indicacao',
  'Especialidade principal': 'especialidade',
  'R$ Orçamento': 'valor_orcamento',
  'Qtd. Tratamentos': 'qtd_tratamentos',
  'Ação': 'acao',
  'Último Contato Realizado Por': 'ultimo_contato_por',
  'Data Último Contato': 'data_ultimo_contato',
  'Data Agendada Retorno': 'data_agendada_retorno',
  'Score': 'score',
};

const COLUNAS_OBRIGATORIAS = ['N° Orçamento', 'Paciente'];

function parseValor(valor) {
  if (typeof valor === 'number') return valor;
  if (!valor) return 0;
  const limpo = String(valor).replace(/[^\d,.-]/g, '').replace(',', '.');
  const numero = parseFloat(limpo);
  return Number.isNaN(numero) ? 0 : numero;
}

function parseScore(valor) {
  if (!valor) return null;
  const texto = String(valor);
  if (texto.includes('NaoRecomendado')) return 'NaoRecomendado';
  if (texto.includes('Recomendado')) return 'Recomendado';
  if (texto.includes('Consulte')) return 'Consulte';
  return null;
}

function parseData(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return valor.toISOString();
  if (typeof valor === 'string' && valor.trim() === '---') return null;
  const partes = String(valor).match(/(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
  if (partes) {
    const [, dia, mes, ano, hora = '00', min = '00'] = partes;
    return new Date(`${ano}-${mes}-${dia}T${hora}:${min}:00`).toISOString();
  }
  return null;
}

function encontrarLinhaCabecalho(matriz) {
  return matriz.findIndex((linha) =>
    COLUNAS_OBRIGATORIAS.every((coluna) => linha.includes(coluna))
  );
}

function parseXls(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const matriz = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null });

  const indiceCabecalho = encontrarLinhaCabecalho(matriz);
  const colunasReconhecidas = indiceCabecalho !== -1;

  const linhas = colunasReconhecidas
    ? XLSX.utils.sheet_to_json(sheet, { defval: null, range: indiceCabecalho })
    : XLSX.utils.sheet_to_json(sheet, { defval: null });

  if (linhas.length === 0) {
    return { pacientes: [], colunasReconhecidas: false };
  }

  const pacientes = linhas.map((linhaCrua) => {
    if (!colunasReconhecidas) {
      return { linhaCrua, dadosMapeados: null };
    }

    const dadosMapeados = {
      numero_orcamento: String(linhaCrua['N° Orçamento'] ?? '').trim(),
      dentista: linhaCrua['Dentista']?.trim() ?? null,
      nome: linhaCrua['Paciente']?.trim() ?? '',
      cpf: linhaCrua['CPF'] ?? null,
      data_nascimento: parseData(linhaCrua['Data Nascimento']),
      telefone: linhaCrua['Telefone'] ?? null,
      celular: linhaCrua['Celular'] ?? null,
      cep: linhaCrua['CEP'] ?? null,
      dt_orcamento: parseData(linhaCrua['Dt. Orçamento']),
      dt_simulacao: parseData(linhaCrua['Dt. Simulação']),
      indicacao: linhaCrua['Indicação'] ?? null,
      especialidade: linhaCrua['Especialidade principal'] ?? null,
      valor_orcamento: parseValor(linhaCrua['R$ Orçamento']),
      qtd_tratamentos: parseInt(linhaCrua['Qtd. Tratamentos'], 10) || 0,
      acao: linhaCrua['Ação'] && linhaCrua['Ação'] !== '---' ? linhaCrua['Ação'] : null,
      ultimo_contato_por: linhaCrua['Último Contato Realizado Por'] ?? null,
      data_ultimo_contato: parseData(linhaCrua['Data Último Contato']),
      data_agendada_retorno: parseData(linhaCrua['Data Agendada Retorno']),
      score: parseScore(linhaCrua['Score']),
    };

    return { linhaCrua, dadosMapeados };
  });

  return { pacientes, colunasReconhecidas };
}

module.exports = { parseXls, MAPA_COLUNAS };

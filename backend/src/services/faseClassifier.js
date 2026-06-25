const openai = require('../config/openai');

const FASES = ['Lead', 'Orcamento Enviado', 'Em Negociacao', 'Retorno Agendado', 'Ganho', 'Perdido'];

function classificarPorRegras(paciente) {
  const { score, acao, valor_orcamento, data_agendada_retorno } = paciente;

  if (score === 'NaoRecomendado') return 'Perdido';
  if (data_agendada_retorno) return 'Retorno Agendado';
  if (acao === 'Próxima Ligação') return 'Em Negociacao';
  if (valor_orcamento > 0.01) return 'Orcamento Enviado';
  return 'Lead';
}

async function classificarPorIA(linhaCrua) {
  const prompt = `Você classifica um paciente de clínica odontológica em uma das fases de um pipeline de vendas.
Fases possíveis: ${FASES.join(', ')}.
Critérios:
- Lead: sem orçamento definido (R$0,01) e sem contato prévio
- Orcamento Enviado: tem valor de orçamento definido, sem ação registrada
- Em Negociacao: ação indica próxima ligação/contato em andamento
- Retorno Agendado: existe uma data de retorno agendada
- Perdido: score indica não recomendado para reativação
- Ganho: não classificar automaticamente nesta fase (só manual)

Dados da linha (formato variável, pode ter nomes de coluna diferentes):
${JSON.stringify(linhaCrua)}

Responda APENAS com o nome exato de uma das fases listadas, sem explicação.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0,
  });

  const fase = response.choices[0].message.content.trim();
  return FASES.includes(fase) ? fase : 'Lead';
}

async function classificarFase(paciente, linhaCrua, { colunasReconhecidas }) {
  if (colunasReconhecidas) {
    return classificarPorRegras(paciente);
  }
  return classificarPorIA(linhaCrua);
}

module.exports = { classificarFase, classificarPorRegras, classificarPorIA, FASES };

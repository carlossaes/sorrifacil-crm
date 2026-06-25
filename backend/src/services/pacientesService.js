const supabase = require('../config/supabase');

async function obterOuCriarDentista(nome) {
  if (!nome) return null;

  const { data: existente, error: erroBusca } = await supabase
    .from('dentistas')
    .select('id')
    .eq('nome', nome)
    .maybeSingle();

  if (erroBusca) throw erroBusca;
  if (existente) return existente.id;

  const { data: criado, error: erroCriacao } = await supabase
    .from('dentistas')
    .insert({ nome })
    .select('id')
    .single();

  if (erroCriacao) throw erroCriacao;
  return criado.id;
}

async function salvarPaciente(dados, fase) {
  const dentista_id = await obterOuCriarDentista(dados.dentista);

  const registro = {
    numero_orcamento: dados.numero_orcamento,
    dentista_id,
    nome: dados.nome,
    cpf: dados.cpf,
    data_nascimento: dados.data_nascimento,
    telefone: dados.telefone,
    celular: dados.celular,
    cep: dados.cep,
    dt_orcamento: dados.dt_orcamento,
    dt_simulacao: dados.dt_simulacao,
    indicacao: dados.indicacao,
    especialidade: dados.especialidade,
    valor_orcamento: dados.valor_orcamento,
    qtd_tratamentos: dados.qtd_tratamentos,
    acao: dados.acao,
    ultimo_contato_por: dados.ultimo_contato_por,
    data_ultimo_contato: dados.data_ultimo_contato,
    data_agendada_retorno: dados.data_agendada_retorno,
    score: dados.score,
    fase,
  };

  const { error } = await supabase
    .from('pacientes')
    .upsert(registro, { onConflict: 'numero_orcamento' });

  if (error) throw error;
}

module.exports = { salvarPaciente, obterOuCriarDentista };

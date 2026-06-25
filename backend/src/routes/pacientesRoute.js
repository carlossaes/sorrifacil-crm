const express = require('express');
const supabase = require('../config/supabase');
const { FASES } = require('../services/faseClassifier');

const router = express.Router();

router.get('/pacientes', async (req, res) => {
  const { data, error } = await supabase
    .from('pacientes')
    .select('*, dentistas(nome)')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ erro: error.message });
  return res.json(data);
});

router.post('/pacientes', async (req, res) => {
  const { nome, celular, telefone, especialidade, valor_orcamento, acao, dentista_nome } =
    req.body;

  if (!nome || !nome.trim()) {
    return res.status(400).json({ erro: 'Nome é obrigatório' });
  }

  let dentista_id = null;
  if (dentista_nome && dentista_nome.trim()) {
    const { data: existente } = await supabase
      .from('dentistas')
      .select('id')
      .eq('nome', dentista_nome.trim())
      .maybeSingle();

    if (existente) {
      dentista_id = existente.id;
    } else {
      const { data: criado, error: erroCriacao } = await supabase
        .from('dentistas')
        .insert({ nome: dentista_nome.trim() })
        .select('id')
        .single();
      if (erroCriacao) return res.status(500).json({ erro: erroCriacao.message });
      dentista_id = criado.id;
    }
  }

  const { data, error } = await supabase
    .from('pacientes')
    .insert({
      numero_orcamento: `MANUAL-${Date.now()}`,
      nome: nome.trim(),
      celular: celular || null,
      telefone: telefone || null,
      especialidade: especialidade || null,
      valor_orcamento: Number(valor_orcamento) || 0,
      acao: acao || null,
      dentista_id,
      fase: 'Lead',
    })
    .select('*, dentistas(nome)')
    .single();

  if (error) return res.status(500).json({ erro: error.message });
  return res.status(201).json(data);
});

router.get('/pacientes/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('pacientes')
    .select('*, dentistas(nome)')
    .eq('id', req.params.id)
    .single();

  if (error) return res.status(404).json({ erro: 'Paciente não encontrado' });
  return res.json(data);
});

router.patch('/pacientes/:id/fase', async (req, res) => {
  const { fase } = req.body;

  if (!FASES.includes(fase)) {
    return res.status(400).json({ erro: `Fase inválida. Use uma de: ${FASES.join(', ')}` });
  }

  const { data, error } = await supabase
    .from('pacientes')
    .update({ fase })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ erro: error.message });
  return res.json(data);
});

const CAMPOS_EDITAVEIS = [
  'nome',
  'celular',
  'telefone',
  'especialidade',
  'valor_orcamento',
  'qtd_tratamentos',
  'acao',
  'data_agendada_retorno',
];

router.patch('/pacientes/:id', async (req, res) => {
  const atualizacao = {};
  for (const campo of CAMPOS_EDITAVEIS) {
    if (req.body[campo] !== undefined) atualizacao[campo] = req.body[campo];
  }

  if (Object.keys(atualizacao).length === 0) {
    return res.status(400).json({ erro: 'Nenhum campo válido para atualizar' });
  }

  const { data, error } = await supabase
    .from('pacientes')
    .update(atualizacao)
    .eq('id', req.params.id)
    .select('*, dentistas(nome)')
    .single();

  if (error) return res.status(500).json({ erro: error.message });
  return res.json(data);
});

router.get('/pacientes/:id/notas', async (req, res) => {
  const { data, error } = await supabase
    .from('paciente_notas')
    .select('*')
    .eq('paciente_id', req.params.id)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ erro: error.message });
  return res.json(data);
});

router.post('/pacientes/:id/notas', async (req, res) => {
  const { texto, autor } = req.body;
  if (!texto || !texto.trim()) {
    return res.status(400).json({ erro: 'Texto da observação é obrigatório' });
  }

  const { data, error } = await supabase
    .from('paciente_notas')
    .insert({ paciente_id: req.params.id, texto: texto.trim(), autor: autor || null })
    .select()
    .single();

  if (error) return res.status(500).json({ erro: error.message });
  return res.status(201).json(data);
});

router.get('/pacientes/:id/historico', async (req, res) => {
  const { data, error } = await supabase
    .from('paciente_historico_fase')
    .select('*')
    .eq('paciente_id', req.params.id)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ erro: error.message });
  return res.json(data);
});

module.exports = router;

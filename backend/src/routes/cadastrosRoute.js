const express = require('express');
const supabase = require('../config/supabase');

const router = express.Router();

const TABELAS = ['dentistas', 'especialidades', 'acoes'];

function validarTabela(req, res, next) {
  if (!TABELAS.includes(req.params.tabela)) {
    return res.status(404).json({ erro: 'Cadastro inexistente' });
  }
  next();
}

router.get('/cadastros/:tabela', validarTabela, async (req, res) => {
  const { data, error } = await supabase
    .from(req.params.tabela)
    .select('id, nome')
    .order('nome', { ascending: true });

  if (error) return res.status(500).json({ erro: error.message });
  return res.json(data);
});

router.post('/cadastros/:tabela', validarTabela, async (req, res) => {
  const { nome } = req.body;
  if (!nome || !nome.trim()) {
    return res.status(400).json({ erro: 'Nome é obrigatório' });
  }

  const { data: existente } = await supabase
    .from(req.params.tabela)
    .select('id, nome')
    .eq('nome', nome.trim())
    .maybeSingle();

  if (existente) return res.status(200).json(existente);

  const { data, error } = await supabase
    .from(req.params.tabela)
    .insert({ nome: nome.trim() })
    .select('id, nome')
    .single();

  if (error) return res.status(500).json({ erro: error.message });
  return res.status(201).json(data);
});

module.exports = router;

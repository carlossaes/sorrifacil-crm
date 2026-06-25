import { useEffect, useState } from 'react';
import {
  obterPaciente,
  atualizarPaciente,
  moverFase,
  listarNotas,
  criarNota,
  listarHistorico,
} from './api';
import { FASES, FASE_LABEL, FASE_COR } from './fases';
import { linkWhatsApp } from './whatsapp';
import { formatarMoeda, paraCentavos, centavosParaReais } from './moeda';
import SeletorCadastro from './SeletorCadastro';

const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function formatarDataHora(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('pt-BR');
}

export default function PacienteModal({ pacienteId, onFechar, onAtualizado }) {
  const [paciente, setPaciente] = useState(null);
  const [aba, setAba] = useState('dados');
  const [form, setForm] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [notas, setNotas] = useState([]);
  const [novaNota, setNovaNota] = useState('');
  const [historico, setHistorico] = useState([]);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    obterPaciente(pacienteId).then((p) => {
      setPaciente(p);
      setForm({ ...p, valor_orcamento: Math.round((p.valor_orcamento || 0) * 100) });
    });
    listarNotas(pacienteId).then(setNotas);
    listarHistorico(pacienteId).then(setHistorico);
  }, [pacienteId]);

  async function salvarDados() {
    setSalvando(true);
    setErro(null);
    try {
      const atualizado = await atualizarPaciente(pacienteId, {
        nome: form.nome,
        celular: form.celular,
        telefone: form.telefone,
        especialidade: form.especialidade,
        valor_orcamento: centavosParaReais(form.valor_orcamento),
        qtd_tratamentos: Number(form.qtd_tratamentos) || 0,
        acao: form.acao,
        data_agendada_retorno: form.data_agendada_retorno || null,
      });
      setPaciente(atualizado);
      onAtualizado(atualizado);
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  async function trocarFase(novaFase) {
    if (novaFase === paciente.fase) return;
    setErro(null);
    try {
      const atualizado = await moverFase(pacienteId, novaFase);
      setPaciente(atualizado);
      onAtualizado(atualizado);
      listarHistorico(pacienteId).then(setHistorico);
    } catch (e) {
      setErro(e.message);
    }
  }

  async function adicionarNota() {
    if (!novaNota.trim()) return;
    const nota = await criarNota(pacienteId, novaNota.trim());
    setNotas((prev) => [nota, ...prev]);
    setNovaNota('');
  }

  if (!paciente || !form) return null;

  return (
    <div className="modal-overlay" onClick={onFechar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>{paciente.nome}</h3>
            <span className="modal-subtitulo">{paciente.dentistas?.nome ?? '—'}</span>
            {paciente.celular && (
              <a
                href={linkWhatsApp(paciente.celular)}
                target="whatsapp-sorrifacil"
                rel="noopener noreferrer"
                className="modal-whats"
              >
                📱 {paciente.celular} — abrir no WhatsApp
              </a>
            )}
          </div>
          <button className="modal-fechar" onClick={onFechar}>✕</button>
        </div>

        <div className="modal-fases">
          {FASES.map((fase) => (
            <button
              key={fase}
              className={`chip-fase ${fase === paciente.fase ? 'chip-fase-ativa' : ''}`}
              style={fase === paciente.fase ? { background: FASE_COR[fase] } : {}}
              onClick={() => trocarFase(fase)}
            >
              {FASE_LABEL[fase]}
            </button>
          ))}
        </div>

        {erro && <div className="modal-erro">{erro}</div>}

        <div className="modal-abas">
          <button className={aba === 'dados' ? 'aba-ativa' : ''} onClick={() => setAba('dados')}>
            Dados
          </button>
          <button
            className={aba === 'notas' ? 'aba-ativa' : ''}
            onClick={() => setAba('notas')}
          >
            Observações ({notas.length})
          </button>
          <button
            className={aba === 'historico' ? 'aba-ativa' : ''}
            onClick={() => setAba('historico')}
          >
            Histórico
          </button>
        </div>

        <div className="modal-corpo">
          {aba === 'dados' && (
            <div className="form-grid">
              <label>
                Nome
                <input
                  value={form.nome || ''}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                />
              </label>
              <label>
                Celular
                <input
                  value={form.celular || ''}
                  onChange={(e) => setForm({ ...form, celular: e.target.value })}
                />
              </label>
              <label>
                Telefone
                <input
                  value={form.telefone || ''}
                  onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                />
              </label>
              <label>
                Especialidade
                <SeletorCadastro
                  tabela="especialidades"
                  valor={form.especialidade}
                  onChange={(nome) => setForm({ ...form, especialidade: nome })}
                />
              </label>
              <label>
                Valor do orçamento
                <input
                  inputMode="numeric"
                  value={formatarMoeda(form.valor_orcamento || 0)}
                  onChange={(e) =>
                    setForm({ ...form, valor_orcamento: paraCentavos(e.target.value) })
                  }
                />
              </label>
              <label>
                Qtd. tratamentos
                <input
                  type="number"
                  value={form.qtd_tratamentos ?? ''}
                  onChange={(e) => setForm({ ...form, qtd_tratamentos: e.target.value })}
                />
              </label>
              <label>
                Próxima ação
                <SeletorCadastro
                  tabela="acoes"
                  valor={form.acao}
                  onChange={(nome) => setForm({ ...form, acao: nome })}
                />
              </label>
              <label>
                Retorno agendado
                <input
                  type="date"
                  value={form.data_agendada_retorno ? form.data_agendada_retorno.slice(0, 10) : ''}
                  onChange={(e) => setForm({ ...form, data_agendada_retorno: e.target.value })}
                />
              </label>
              <button className="botao-salvar" onClick={salvarDados} disabled={salvando}>
                {salvando ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          )}

          {aba === 'notas' && (
            <div className="notas">
              <div className="nota-nova">
                <textarea
                  placeholder="Adicionar observação..."
                  value={novaNota}
                  onChange={(e) => setNovaNota(e.target.value)}
                />
                <button onClick={adicionarNota}>Adicionar</button>
              </div>
              <div className="notas-lista">
                {notas.length === 0 && <p className="vazio">Nenhuma observação ainda.</p>}
                {notas.map((n) => (
                  <div key={n.id} className="nota-item">
                    <p>{n.texto}</p>
                    <span>{formatarDataHora(n.created_at)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {aba === 'historico' && (
            <div className="historico-lista">
              {historico.length === 0 && <p className="vazio">Sem histórico ainda.</p>}
              {historico.map((h) => (
                <div key={h.id} className="historico-item">
                  <span className="historico-seta">
                    {h.fase_anterior ? `${FASE_LABEL[h.fase_anterior]} → ` : 'Criado em '}
                    <strong>{FASE_LABEL[h.fase_nova]}</strong>
                  </span>
                  <span className="historico-data">{formatarDataHora(h.created_at)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

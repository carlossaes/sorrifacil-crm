import { useState } from 'react';
import { criarPaciente } from './api';
import { formatarMoeda, paraCentavos, centavosParaReais } from './moeda';
import SeletorCadastro from './SeletorCadastro';

const VAZIO = {
  nome: '',
  celular: '',
  telefone: '',
  especialidade: '',
  valor_orcamento: 0,
  acao: '',
  dentista_nome: '',
};

export default function NovoLeadModal({ onFechar, onCriado }) {
  const [form, setForm] = useState(VAZIO);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  async function salvar() {
    if (!form.nome.trim()) {
      setErro('Nome é obrigatório');
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      const criado = await criarPaciente({
        ...form,
        valor_orcamento: centavosParaReais(form.valor_orcamento),
      });
      onCriado(criado);
      onFechar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onFechar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Novo Lead</h3>
          <button className="modal-fechar" onClick={onFechar}>✕</button>
        </div>

        {erro && <div className="modal-erro">{erro}</div>}

        <div className="modal-corpo">
          <div className="form-grid">
            <label>
              Nome *
              <input
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                autoFocus
              />
            </label>
            <label>
              Celular
              <input
                value={form.celular}
                onChange={(e) => setForm({ ...form, celular: e.target.value })}
                placeholder="(43) 99999-9999"
              />
            </label>
            <label>
              Telefone
              <input
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
              />
            </label>
            <label>
              Dentista
              <SeletorCadastro
                tabela="dentistas"
                valor={form.dentista_nome}
                onChange={(nome) => setForm({ ...form, dentista_nome: nome })}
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
                value={formatarMoeda(form.valor_orcamento)}
                onChange={(e) =>
                  setForm({ ...form, valor_orcamento: paraCentavos(e.target.value) })
                }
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
            <button className="botao-salvar" onClick={salvar} disabled={salvando}>
              {salvando ? 'Criando...' : 'Criar lead'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

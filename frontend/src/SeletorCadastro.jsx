import { useEffect, useState } from 'react';
import { listarCadastro, criarCadastro } from './api';

export default function SeletorCadastro({ tabela, valor, onChange }) {
  const [itens, setItens] = useState([]);
  const [criandoNovo, setCriandoNovo] = useState(false);
  const [novoNome, setNovoNome] = useState('');

  useEffect(() => {
    listarCadastro(tabela).then(setItens);
  }, [tabela]);

  function handleSelect(e) {
    if (e.target.value === '__novo__') {
      setCriandoNovo(true);
      return;
    }
    onChange(e.target.value);
  }

  async function confirmarNovo() {
    if (!novoNome.trim()) {
      setCriandoNovo(false);
      return;
    }
    const criado = await criarCadastro(tabela, novoNome.trim());
    setItens((prev) =>
      prev.some((i) => i.nome === criado.nome)
        ? prev
        : [...prev, criado].sort((a, b) => a.nome.localeCompare(b.nome))
    );
    onChange(criado.nome);
    setCriandoNovo(false);
    setNovoNome('');
  }

  if (criandoNovo) {
    return (
      <div className="seletor-novo">
        <input
          autoFocus
          placeholder="Digite o novo nome..."
          value={novoNome}
          onChange={(e) => setNovoNome(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && confirmarNovo()}
        />
        <button type="button" onClick={confirmarNovo}>OK</button>
        <button type="button" onClick={() => setCriandoNovo(false)}>✕</button>
      </div>
    );
  }

  return (
    <select value={valor || ''} onChange={handleSelect}>
      <option value="">Selecione...</option>
      {itens.map((item) => (
        <option key={item.id} value={item.nome}>
          {item.nome}
        </option>
      ))}
      <option value="__novo__">+ Adicionar novo...</option>
    </select>
  );
}

import { useEffect, useState, useRef } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import KanbanColumn from './KanbanColumn';
import PacienteModal from './PacienteModal';
import NovoLeadModal from './NovoLeadModal';
import { FASES } from './fases';
import { listarPacientes, moverFase, importarXls } from './api';
import './App.css';

function App() {
  const [pacientes, setPacientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [importando, setImportando] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const [pacienteAberto, setPacienteAberto] = useState(null);
  const [novoLeadAberto, setNovoLeadAberto] = useState(false);
  const inputRef = useRef(null);

  async function carregar() {
    setCarregando(true);
    try {
      const dados = await listarPacientes();
      setPacientes(dados);
    } catch (erro) {
      setMensagem(`Erro ao carregar pacientes: ${erro.message}`);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function handleDragEnd(result) {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) return;

    const novaFase = destination.droppableId;
    setPacientes((prev) =>
      prev.map((p) => (p.id === draggableId ? { ...p, fase: novaFase } : p))
    );

    try {
      await moverFase(draggableId, novaFase);
    } catch (erro) {
      setMensagem(`Erro ao mover paciente: ${erro.message}`);
      carregar();
    }
  }

  async function handleImportar(e) {
    const arquivo = e.target.files[0];
    if (!arquivo) return;

    setImportando(true);
    setMensagem(null);
    try {
      const resultado = await importarXls(arquivo);
      setMensagem(
        `Importação concluída: ${resultado.importados}/${resultado.total} pacientes. ${
          resultado.erros.length ? `${resultado.erros.length} erro(s).` : ''
        }`
      );
      await carregar();
    } catch (erro) {
      setMensagem(`Erro na importação: ${erro.message}`);
    } finally {
      setImportando(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="marca">
          <div className="marca-logo">
            <svg viewBox="0 0 40 24" width="26" height="16" fill="none">
              <path d="M2 2c4 6 10 6 18 0" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
              <path d="M20 2c4 6 10 6 18 0" stroke="#fff" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h1>Sorrifácil</h1>
            <span>sorrir é uma conquista.</span>
          </div>
        </div>
        <div className="acoes">
          <button className="botao-novo-lead" onClick={() => setNovoLeadAberto(true)}>
            + Novo Lead
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleImportar}
            disabled={importando}
            id="upload-xls"
          />
          <label htmlFor="upload-xls" className="botao-upload" aria-disabled={importando}>
            {importando ? 'Importando...' : '⬆ Importar XLS'}
          </label>
        </div>
      </header>

      {mensagem && <div className="mensagem">{mensagem}</div>}

      {carregando ? (
        <p className="carregando">Carregando pacientes...</p>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="kanban">
            {FASES.map((fase) => (
              <KanbanColumn
                key={fase}
                fase={fase}
                pacientes={pacientes.filter((p) => p.fase === fase)}
                onAbrirPaciente={setPacienteAberto}
              />
            ))}
          </div>
        </DragDropContext>
      )}

      {pacienteAberto && (
        <PacienteModal
          pacienteId={pacienteAberto}
          onFechar={() => setPacienteAberto(null)}
          onAtualizado={(atualizado) =>
            setPacientes((prev) =>
              prev.map((p) => (p.id === atualizado.id ? { ...p, ...atualizado } : p))
            )
          }
        />
      )}

      {novoLeadAberto && (
        <NovoLeadModal
          onFechar={() => setNovoLeadAberto(false)}
          onCriado={(criado) => setPacientes((prev) => [criado, ...prev])}
        />
      )}
    </div>
  );
}

export default App;

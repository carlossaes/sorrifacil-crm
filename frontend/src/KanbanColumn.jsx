import { Droppable } from '@hello-pangea/dnd';
import PacienteCard from './PacienteCard';
import { FASE_LABEL, FASE_COR } from './fases';

const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function KanbanColumn({ fase, pacientes, onAbrirPaciente }) {
  const total = pacientes.reduce((soma, p) => soma + (p.valor_orcamento || 0), 0);

  return (
    <div className="coluna">
      <div className="coluna-faixa" style={{ background: FASE_COR[fase] }} />
      <h2>
        <span className="coluna-titulo">{FASE_LABEL[fase]}</span>
        <span className="contagem">{pacientes.length}</span>
      </h2>
      <div className="coluna-total">{formatador.format(total)}</div>
      <Droppable droppableId={fase}>
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="coluna-cards"
          >
            {pacientes.map((paciente, index) => (
              <PacienteCard
                key={paciente.id}
                paciente={paciente}
                index={index}
                onAbrir={onAbrirPaciente}
              />
            ))}
            {pacientes.length === 0 && (
              <div className="coluna-vazia">Nenhum paciente</div>
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}

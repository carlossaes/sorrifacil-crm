import { Draggable } from '@hello-pangea/dnd';
import { linkWhatsApp } from './whatsapp';

const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function formatarData(iso) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('pt-BR');
}

export default function PacienteCard({ paciente, index, onAbrir }) {
  return (
    <Draggable draggableId={paciente.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="card"
          onClick={() => onAbrir(paciente.id)}
          style={{
            ...provided.draggableProps.style,
            opacity: snapshot.isDragging ? 0.85 : 1,
          }}
        >
          <div className="card-topo">
            <strong>{paciente.nome}</strong>
            {paciente.score && (
              <span className={`score score-${paciente.score}`}>{paciente.score}</span>
            )}
          </div>
          <span className="dentista">{paciente.dentistas?.nome ?? '—'}</span>
          <span className="valor">{formatador.format(paciente.valor_orcamento || 0)}</span>

          {(paciente.data_agendada_retorno || paciente.celular) && (
            <div className="rodape">
              {paciente.data_agendada_retorno && (
                <span className="retorno">📅 {formatarData(paciente.data_agendada_retorno)}</span>
              )}
              {paciente.celular && (
                <a
                  href={linkWhatsApp(paciente.celular)}
                  target="whatsapp-sorrifacil"
                  rel="noopener noreferrer"
                  className="celular celular-whats"
                  onClick={(e) => e.stopPropagation()}
                  title="Abrir conversa no WhatsApp"
                >
                  📱 {paciente.celular}
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}

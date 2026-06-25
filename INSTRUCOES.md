# PROJETO: Sorrifácil — CRM + WhatsApp + IA
**Responsável técnico:** Carlos Sales / Usina TI — Cambé, PR  
**Data de início:** Junho/2026

---

## Objetivo
Construir um CRM proprietário para a Sorrifácil (clínica odontológica) com as seguintes funções:
- Importar base de pacientes a partir de arquivo XLS
- IA interpreta o XLS e insere cada contato na fase correta do pipeline automaticamente
- Interface visual Kanban com as fases do pipeline
- Operador pode mover contatos entre fases manualmente
- Fase 2 (após aprovação do cliente): disparo de mensagens WhatsApp via Evolution API

---

## Stack definida
- **CRM:** proprietário — desenvolvido neste projeto (web app)
- **Automação de fluxos:** n8n (Fase 2)
- **WhatsApp:** Evolution API (Fase 2)
- **IA:** OpenAI API (GPT-4o-mini ou GPT-4o) — interpreta XLS e classifica fases
- **Banco de dados:** PostgreSQL (preferência) ou SQLite para MVP
- **Backend:** Node.js ou Python (definir na primeira sessão)
- **Frontend:** interface web Kanban

---

## Fases do Pipeline (Kanban)

| Fase | Critério de entrada via IA | Movimentação manual |
|---|---|---|
| **Lead** | Sem orçamento (R$0,01), sem contato prévio | Sim |
| **Orçamento Enviado** | Tem valor definido, sem ação registrada | Sim |
| **Em Negociação** | Ação = "Próxima Ligação" | Sim |
| **Retorno Agendado** | Campo "Data Agendada Retorno" preenchido | Sim |
| **Ganho** | Movido manualmente pelo operador | Somente manual |
| **Perdido** | Score = NaoRecomendado ou movido manualmente | Sim |

**Regra:** A IA classifica automaticamente na importação do XLS. O operador pode mover qualquer contato entre fases a qualquer momento.

---

## Fluxo de importação com IA
1. Operador acessa tela de importação
2. Faz upload do arquivo XLS
3. IA lê o arquivo e interpreta cada linha
4. IA identifica a fase correta com base nos campos disponíveis
5. Contatos são inseridos no banco de dados na fase correspondente
6. Kanban é atualizado automaticamente
7. Sistema aceita múltiplos XLS em formatos diferentes — IA adapta a interpretação

---

## Fonte de dados inicial
Arquivo: `BASE_SORRIFACIL.xlsx`
- 59 pacientes com orçamentos não efetivados
- Maioria classificada como "Orçamento Enviado" ou "Em Negociação"
- Ver detalhes completos em `BRIEFING_BASE.md`

---

## Estrutura da base de dados (XLS atual)
| Campo | Tipo | Uso |
|---|---|---|
| N° Orçamento | ID único | Chave primária |
| Dentista | Texto | Filtro/segmentação |
| Paciente | Texto | Nome de contato |
| CPF | Texto | Identificação (LGPD) |
| Data Nascimento | Data | Personalização |
| Telefone | Texto | Contato fixo |
| Celular | Texto | Canal WhatsApp (Fase 2) |
| CEP | Texto | Localização |
| Dt. Orçamento | Data | Quando foi gerado |
| Dt. Simulação | Data | Indicador de interesse |
| Indicação | Texto | Canal de origem |
| Especialidade principal | Texto | Segmentação |
| R$ Orçamento | Valor | Prioridade |
| Qtd. Tratamentos | Número | Complexidade |
| Ação | Texto | Status atual |
| Último Contato Realizado Por | Texto | Responsável |
| Data Último Contato | Data | Histórico |
| Data Agendada Retorno | Data | Agendamento |
| Score | Texto | Recomendado / Consulte / NaoRecomendado |

---

## Ordem de desenvolvimento — Fase 1 (MVP)
1. Estrutura do banco de dados (tabelas e relacionamentos)
2. Tela de importação de XLS com upload
3. IA interpreta o XLS e classifica cada contato por fase
4. Interface Kanban com as 6 fases
5. Movimentação manual de cards entre fases pelo operador
6. Visualização do card com dados do paciente

## Fase 2 (após aprovação do cliente)
7. Integração Evolution API (disparo manual de WhatsApp primeiro)
8. Automação n8n (disparo em fila automático)
9. IA responde e qualifica respostas do paciente
10. Painel de métricas e relatórios

---

## Regras do projeto
- Sempre responder em português BR
- Antes de gerar código, confirmar a etapa afetada
- Toda rota criada deve ter: método, endpoint, payload e retorno documentados
- Fluxos n8n sempre entregues como JSON pronto para importar (Fase 2)
- Não avançar para próxima etapa sem validação da etapa atual
- Arquitetura deve suportar escalar para outros clientes no futuro
- Nunca hardcodar credenciais — sempre usar variáveis de ambiente (.env)
- CPFs e dados sensíveis tratados com cuidado (LGPD)

---

## Arquivos na pasta do projeto
- `INSTRUCOES.md` — este arquivo
- `BRIEFING_BASE.md` — análise completa da base de dados
- `BASE_SORRIFACIL.xlsx` — base original de pacientes

---

## Comando para iniciar no Claude Code
Ao abrir nova sessão, mande:
> "Leia o INSTRUCOES.md e o BRIEFING_BASE.md e me diga por onde vamos começar."

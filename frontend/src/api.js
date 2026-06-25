import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3333/api',
});

export const listarPacientes = () => api.get('/pacientes').then((r) => r.data);

export const criarPaciente = (dados) => api.post('/pacientes', dados).then((r) => r.data);

export const listarCadastro = (tabela) => api.get(`/cadastros/${tabela}`).then((r) => r.data);

export const criarCadastro = (tabela, nome) =>
  api.post(`/cadastros/${tabela}`, { nome }).then((r) => r.data);

export const obterPaciente = (id) => api.get(`/pacientes/${id}`).then((r) => r.data);

export const atualizarPaciente = (id, dados) =>
  api.patch(`/pacientes/${id}`, dados).then((r) => r.data);

export const moverFase = (id, fase) =>
  api.patch(`/pacientes/${id}/fase`, { fase }).then((r) => r.data);

export const listarNotas = (id) => api.get(`/pacientes/${id}/notas`).then((r) => r.data);

export const criarNota = (id, texto, autor) =>
  api.post(`/pacientes/${id}/notas`, { texto, autor }).then((r) => r.data);

export const listarHistorico = (id) => api.get(`/pacientes/${id}/historico`).then((r) => r.data);

export const importarXls = (arquivo) => {
  const formData = new FormData();
  formData.append('arquivo', arquivo);
  return api.post('/import', formData).then((r) => r.data);
};

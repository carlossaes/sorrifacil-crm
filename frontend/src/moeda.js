const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatarMoeda(valorEmCentavos) {
  return formatador.format(valorEmCentavos / 100);
}

export function paraCentavos(textoFormatado) {
  const digitos = textoFormatado.replace(/\D/g, '');
  return digitos ? Number(digitos) : 0;
}

export function centavosParaReais(centavos) {
  return centavos / 100;
}

export function linkWhatsApp(celular) {
  if (!celular) return null;

  const digitos = celular.replace(/\D/g, '');
  if (!digitos) return null;

  const numero = digitos.startsWith('55') ? digitos : `55${digitos}`;
  return `https://web.whatsapp.com/send?phone=${numero}`;
}

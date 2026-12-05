// =============================================================
// validacoes.js — regras de validação usadas nos formulários.
// São as mesmas regras do servidor (src/utils/validacoes.js):
// aqui servem para dar retorno imediato ao usuário; o servidor
// valida de novo, porque o navegador pode ser contornado.
// =============================================================

export function somenteDigitos(texto) {
  return String(texto ?? '').replace(/\D/g, '');
}

export function validarCpf(cpf) {
  const digitos = somenteDigitos(cpf);
  if (digitos.length !== 11 || /^(\d)\1{10}$/.test(digitos)) return false;

  const calcularDigito = (quantidade) => {
    let soma = 0;
    for (let i = 0; i < quantidade; i++) {
      soma += Number(digitos[i]) * (quantidade + 1 - i);
    }
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return calcularDigito(9) === Number(digitos[9]) && calcularDigito(10) === Number(digitos[10]);
}

export function validarPlaca(placa) {
  const normalizada = String(placa ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(normalizada);
}

export function validarTelefone(telefone) {
  const digitos = somenteDigitos(telefone);
  return digitos.length === 10 || digitos.length === 11;
}

// Validadores usados pelo atributo data-validar="..." nos inputs
export const validadoresPersonalizados = {
  cpf: { validar: validarCpf, mensagem: 'Informe um CPF válido.' },
  placa: { validar: validarPlaca, mensagem: 'Informe uma placa válida (ABC1234 ou ABC1D23).' },
  telefone: { validar: validarTelefone, mensagem: 'Informe o telefone com DDD (10 ou 11 dígitos).' },
};

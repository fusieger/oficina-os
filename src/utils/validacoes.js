// src/utils/validacoes.js
// Funções de validação reutilizadas pelos models e controllers (server-side).

/** Remove tudo que não for dígito: "123.456.789-09" -> "12345678909" */
function somenteDigitos(valor) {
  return String(valor ?? '').replace(/\D/g, '');
}

/** Converte string vazia/espaços em null (útil para campos opcionais). */
function vazioParaNulo(valor) {
  if (valor === undefined || valor === null) return null;
  const texto = String(valor).trim();
  return texto === '' ? null : texto;
}

/** Valida CPF pelos dígitos verificadores. */
function validarCpf(valor) {
  const cpf = somenteDigitos(valor);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  const calcularDigito = (base, pesoInicial) => {
    const soma = base
      .split('')
      .reduce((total, digito, indice) => total + Number(digito) * (pesoInicial - indice), 0);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  const digito1 = calcularDigito(cpf.slice(0, 9), 10);
  const digito2 = calcularDigito(cpf.slice(0, 10), 11);
  return digito1 === Number(cpf[9]) && digito2 === Number(cpf[10]);
}

/** Normaliza placa: maiúsculas e sem hífen/espaços. */
function normalizarPlaca(valor) {
  return String(valor ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Aceita placa antiga (ABC1234) e Mercosul (ABC1D23). */
function validarPlaca(valor) {
  return /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(normalizarPlaca(valor));
}

function validarEmail(valor) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(valor ?? '').trim());
}

/** Converte para inteiro positivo ou retorna null (para ids vindos da URL). */
function paraIdValido(valor) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

module.exports = {
  somenteDigitos,
  vazioParaNulo,
  validarCpf,
  normalizarPlaca,
  validarPlaca,
  validarEmail,
  paraIdValido,
};

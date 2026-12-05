// Regras de domínio reutilizadas pelos validators (princípio DRY:
// cada regra existe em um único lugar).

function somenteDigitos(texto) {
  return String(texto ?? '').replace(/\D/g, '');
}

// Valida CPF pelos dígitos verificadores
function validarCpf(cpf) {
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

// Placa antiga (ABC1234) ou Mercosul (ABC1D23)
function normalizarPlaca(placa) {
  return String(placa ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function validarPlaca(placa) {
  return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(normalizarPlaca(placa));
}

module.exports = { somenteDigitos, validarCpf, normalizarPlaca, validarPlaca };

function valor(id) {
  return document.getElementById(id).value.trim();
}

function textoOuTraco(id) {
  return valor(id) || "-";
}

function numero(id) {
  const raw = valor(id).replace(",", ".");
  if (raw === "") return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatarData(dataIso) {
  if (!dataIso) return "-";
  const [ano, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function formatarNumero(num, casas = 1) {
  if (num === null || num === undefined || Number.isNaN(num)) return "-";
  return Number(num).toFixed(casas).replace(".", ",");
}

function getSelecionados(name) {
  return Array.from(
    document.querySelectorAll(`input[name="${name}"]:checked`),
  ).map((item) => item.value);
}

function secaoIncluida(nome) {
  const input = document.querySelector(
    `.include-section[data-section="${nome}"]`,
  );
  return input ? input.checked : true;
}

function getFaixaEtariaFormula() {
  const idade = numero("idade");

  if (idade === null) return null;
  if (idade >= 19 && idade <= 59) return "19-59";
  if (idade >= 60 && idade <= 80) return "60-80";

  return null;
}

function getPesoEstimadoInfo() {
  const sexo = valor("sexo");
  const cor = valor("corFormula");
  const idade = numero("idade");
  const aj = numero("alturaJoelho");
  const cb = numero("circunferenciaBraco");
  const faixa = getFaixaEtariaFormula();

  if (!sexo || !cor || idade === null || aj === null || cb === null) {
    return {
      valor: null,
      formula: "-",
      grupo: "-",
      erro: "Não calculado - preencha sexo, idade, raça/cor, AJ e CB.",
    };
  }

  if (!faixa) {
    return {
      valor: null,
      formula: "-",
      grupo: "-",
      erro: "Não calculado - fórmula disponível para idade entre 19 e 80 anos.",
    };
  }

  const chave = `${sexo}|${faixa}|${cor}`;

  const formulas = {
    "Feminino|19-59|Branca": {
      grupo: "Mulheres 19-59 anos - branca",
      formula: "AJ x 1,01 + CB x 2,81 - 66,04",
      calcular: () => aj * 1.01 + cb * 2.81 - 66.04,
    },
    "Feminino|19-59|Negra": {
      grupo: "Mulheres 19-59 anos - negra",
      formula: "AJ x 1,24 + CB x 2,97 - 82,48",
      calcular: () => aj * 1.24 + cb * 2.97 - 82.48,
    },
    "Feminino|60-80|Branca": {
      grupo: "Mulheres 60-80 anos - branca",
      formula: "AJ x 1,09 + CB x 2,68 - 65,51",
      calcular: () => aj * 1.09 + cb * 2.68 - 65.51,
    },
    "Feminino|60-80|Negra": {
      grupo: "Mulheres 60-80 anos - negra",
      formula: "AJ x 1,50 + CB x 2,58 - 84,22",
      calcular: () => aj * 1.5 + cb * 2.58 - 84.22,
    },
    "Masculino|19-59|Branca": {
      grupo: "Homens 19-59 anos - branco",
      formula: "AJ x 1,19 + CB x 3,21 - 86,82",
      calcular: () => aj * 1.19 + cb * 3.21 - 86.82,
    },
    "Masculino|19-59|Negra": {
      grupo: "Homens 19-59 anos - negro",
      formula: "AJ x 1,09 + CB x 3,14 - 83,72",
      calcular: () => aj * 1.09 + cb * 3.14 - 83.72,
    },
    "Masculino|60-80|Branca": {
      grupo: "Homens 60-80 anos - branco",
      formula: "AJ x 1,10 + CB x 3,07 - 75,81",
      calcular: () => aj * 1.1 + cb * 3.07 - 75.81,
    },
    "Masculino|60-80|Negra": {
      grupo: "Homens 60-80 anos - negro",
      formula: "AJ x 0,44 + CB x 2,86 - 39,21",
      calcular: () => aj * 0.44 + cb * 2.86 - 39.21,
    },
  };

  const item = formulas[chave];

  if (!item) {
    return {
      valor: null,
      formula: "-",
      grupo: "-",
      erro: "Não calculado - combinação não encontrada.",
    };
  }

  return {
    valor: item.calcular(),
    formula: item.formula,
    grupo: item.grupo,
    erro: "",
  };
}

function getAlturaEstimadaInfo() {
  const sexo = valor("sexo");
  const idade = numero("idade");
  const aj = numero("alturaJoelho");

  if (!sexo || idade === null || aj === null) {
    return {
      valor: null,
      formula: "-",
      grupo: "-",
      erro: "Não calculado - preencha sexo, idade e AJ.",
    };
  }

  if (sexo === "Masculino") {
    return {
      valor: 64.19 - 0.04 * idade + 2.02 * aj,
      formula: "64,19 - 0,04 x idade + 2,02 x AJ",
      grupo: "Homem",
      erro: "",
    };
  }

  if (sexo === "Feminino") {
    return {
      valor: 84.88 - 0.24 * idade + 1.83 * aj,
      formula: "84,88 - 0,24 x idade + 1,83 x AJ",
      grupo: "Mulher",
      erro: "",
    };
  }

  return {
    valor: null,
    formula: "-",
    grupo: "-",
    erro: "Não calculado - sexo não informado.",
  };
}

function getAlturaEmMetros() {
  const altura = numero("altura");

  if (altura !== null) {
    return altura > 3 ? altura / 100 : altura;
  }

  if (valor("tipoAltura") === "Estimada") {
    const estimada = getAlturaEstimadaInfo();

    if (estimada.valor !== null) {
      return estimada.valor / 100;
    }
  }

  return null;
}

function getImc() {
  const peso = getPesoAtualParaCalculos();
  const alturaMetros = getAlturaEmMetros();

  if (!peso || !alturaMetros) return null;

  return peso / (alturaMetros * alturaMetros);
}

function montarAlturaComTipo() {
  const alturaInformada = numero("altura");
  const tipo = textoOuTraco("tipoAltura");

  if (alturaInformada !== null) {
    if (alturaInformada > 3) {
      return `${formatarNumero(alturaInformada, 1)} cm (${tipo})`;
    }

    return `${formatarNumero(alturaInformada, 2)} m (${tipo})`;
  }

  if (tipo === "Estimada") {
    const estimada = getAlturaEstimadaInfo();

    if (estimada.valor !== null) {
      return `${formatarNumero(estimada.valor, 1)} cm (Estimada por fórmula)`;
    }

    return estimada.erro;
  }

  if (tipo !== "-") return `- (${tipo})`;

  return "-";
}

function getDadosEstimativaTexto() {
  if (!algumaMedidaEstimativaSelecionada()) return "-";

  const dados = [
    `Sexo: ${textoOuTraco("sexo")}`,
    `Idade: ${textoOuTraco("idade")}`,
    `Raça/cor: ${textoOuTraco("corFormula")}`,
    `AJ: ${textoOuTraco("alturaJoelho") === "-" ? "-" : textoOuTraco("alturaJoelho") + " cm"}`,
    `CB: ${textoOuTraco("circunferenciaBraco") === "-" ? "-" : textoOuTraco("circunferenciaBraco") + " cm"}`,
  ];

  return dados.join("; ");
}

function getFormulaAlturaTexto() {
  if (valor("tipoAltura") !== "Estimada") return "-";

  const estimada = getAlturaEstimadaInfo();

  if (estimada.valor === null) return estimada.erro;

  return `${estimada.grupo}: ${estimada.formula} = ${formatarNumero(estimada.valor, 1)} cm`;
}

function adicionarLinha(linhas, campo, resposta) {
  const ocultarVazios = document.getElementById("ocultarVazios").checked;
  const respostaFinal = resposta || "-";

  if (ocultarVazios && respostaFinal === "-") {
    return;
  }

  linhas.push(`${campo}: ${respostaFinal}`);
}

function adicionarLinhasDaSecao(linhas, nomeSecao, itens) {
  if (!secaoIncluida(nomeSecao)) return;

  itens.forEach(([campo, resposta]) => {
    adicionarLinha(linhas, campo, resposta);
  });
}

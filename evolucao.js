const refeicoes = [
  { id: "cafeManha", rotulo: "Aceitação café da manhã" },
  { id: "lancheManha", rotulo: "Aceitação lanche da manhã" },
  { id: "almoco", rotulo: "Aceitação almoço" },
  { id: "lancheTarde", rotulo: "Aceitação lanche da tarde" },
  { id: "jantar", rotulo: "Aceitação jantar" },
  { id: "ceia", rotulo: "Aceitação ceia" },
];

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

function getMediaAceitacao() {
  const valores = refeicoes
    .map((refeicao) => numero(refeicao.id))
    .filter((item) => item !== null);

  if (!valores.length) return null;

  const soma = valores.reduce((total, atual) => total + atual, 0);
  return soma / valores.length;
}

function classificarAceitacao(media) {
  if (media === null) return "-";
  if (media < 50) return "baixa";
  if (media <= 75) return "regular";
  return "boa";
}

function algumaMedidaEstimativaSelecionada() {
  return (
    valor("tipoPeso") === "Estimado" ||
    valor("tipoPesoInternacao") === "Estimado" ||
    valor("tipoAltura") === "Estimada"
  );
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

function getPesoAtualParaCalculos() {
  const pesoInformado = numero("peso");

  if (pesoInformado !== null) return pesoInformado;

  if (valor("tipoPeso") === "Estimado") {
    const estimado = getPesoEstimadoInfo();
    return estimado.valor;
  }

  return null;
}

function getPesoInternacaoParaCalculos() {
  const pesoInformado = numero("pesoInternacao");

  if (pesoInformado !== null) return pesoInformado;

  if (valor("tipoPesoInternacao") === "Estimado") {
    const estimado = getPesoEstimadoInfo();
    return estimado.valor;
  }

  return null;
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

function getRiscoNrs() {
  const pontuacao = numero("pontuacaoNrs");

  if (pontuacao === null) return "-";

  return pontuacao >= 3 ? "Com risco nutricional" : "Sem risco nutricional";
}

function getIntercorrenciasIntestinais() {
  const escolhaManual = valor("intercorrenciasIntestinais");

  if (escolhaManual === "Sem") return "sem";
  if (escolhaManual === "Com") return "com";

  const sintomas = getSelecionados("sintomas");
  const sintomasIntestinais = [
    "Náuseas",
    "Vômitos",
    "Diarreia",
    "Constipação",
    "Dor abdominal",
  ];
  const temIntercorrencia = sintomas.some((sintoma) =>
    sintomasIntestinais.includes(sintoma),
  );

  return temIntercorrencia ? "com" : "sem";
}

function getSuplementacaoTexto() {
  const status = valor("suplementacaoStatus");

  if (!status) return "-";

  if (status === "Não") {
    return "Sem suplementação";
  }

  const tipo = valor("tipoSuplementacao");

  if (!tipo) {
    return "Com suplementação";
  }

  if (tipo === "Outra") {
    const outra = textoOuTraco("outraSuplementacao");
    return outra === "-"
      ? "Com suplementação - outra"
      : `Com suplementação - ${outra}`;
  }

  return `Com suplementação ${tipo.toLowerCase()}`;
}

function getOrientacaoAltaTexto() {
  const status = valor("altaOrientacao");

  if (!status) return "-";

  if (status === "Com orientação realizada") {
    const detalhe = textoOuTraco("detalheOrientacaoAlta");
    return detalhe === "-"
      ? "Com orientação realizada"
      : `Com orientação realizada - ${detalhe}`;
  }

  return status;
}

function getMaterialInformativoTexto() {
  const status = valor("materialInformativo");

  if (!status) return "-";

  if (status === "Com material informativo entregue") {
    const tipo = textoOuTraco("tipoMaterialInformativo");
    return tipo === "-"
      ? "Com material informativo entregue"
      : `Com material informativo entregue - ${tipo}`;
  }

  return status;
}

function getCondutaNutricionalTexto() {
  const conduta = valor("condutaDieta");

  if (!conduta) return "-";

  if (conduta === "Ajustar dieta") {
    const detalhe = textoOuTraco("detalheAjusteDieta");
    return detalhe === "-" ? "Ajustar dieta" : `Ajustar dieta - ${detalhe}`;
  }

  return conduta;
}

function getNecessidades() {
  const peso = getPesoAtualParaCalculos();
  const caloriasKg = numero("caloriasKg");
  const proteinasKg = numero("proteinasKg");
  const hidratacaoKg = numero("hidratacaoKg");

  return {
    kcalDia: peso && caloriasKg ? peso * caloriasKg : null,
    proteinasDia: peso && proteinasKg ? peso * proteinasKg : null,
    hidratacaoDia: peso && hidratacaoKg ? peso * hidratacaoKg : null,
  };
}

function getPesoReferenciaInfo() {
  const pesoInternacao = getPesoInternacaoParaCalculos();
  const tipoPesoInternacao = valor("tipoPesoInternacao");

  if (pesoInternacao !== null) {
    let origem = "peso na internação";

    if (tipoPesoInternacao === "Aferido") {
      origem = "peso na internação aferido";
    }

    if (tipoPesoInternacao === "Estimado") {
      origem = "peso na internação estimado";
    }

    if (tipoPesoInternacao === "Referido") {
      origem = "peso na internação referido";
    }

    return {
      valor: pesoInternacao,
      origem,
    };
  }

  return {
    valor: null,
    origem: "peso na internação não informado",
  };
}

function getIndicePesoInfo(pesoReavaliacao) {
  const referencia = getPesoReferenciaInfo();

  if (pesoReavaliacao === null) {
    return {
      percentual: null,
      texto: "-",
    };
  }

  if (referencia.valor === null) {
    return {
      percentual: null,
      texto: "Não calculado - informe o peso da internação",
    };
  }

  const percentual =
    ((pesoReavaliacao - referencia.valor) / referencia.valor) * 100;

  if (percentual < 0) {
    return {
      percentual,
      texto: `Perda de ${formatarNumero(Math.abs(percentual), 2)}% em relação ao ${referencia.origem}`,
    };
  }

  if (percentual > 0) {
    return {
      percentual,
      texto: `Ganho de ${formatarNumero(percentual, 2)}% em relação ao ${referencia.origem}`,
    };
  }

  return {
    percentual,
    texto: `Sem perda ou ganho de peso em relação ao ${referencia.origem}`,
  };
}

function getIndicePesoAtualInfo() {
  const pesoInternacao = getPesoInternacaoParaCalculos();
  const pesoAtual = getPesoAtualParaCalculos();
  const origem =
    valor("tipoPesoInternacao") === "Estimado"
      ? "peso na internação estimado"
      : "peso na internação";

  if (pesoInternacao === null || pesoAtual === null) {
    return {
      percentual: null,
      texto: "-",
    };
  }

  const percentual = ((pesoAtual - pesoInternacao) / pesoInternacao) * 100;

  if (percentual < 0) {
    return {
      percentual,
      texto: `Perda de ${formatarNumero(Math.abs(percentual), 2)}% em relação ao ${origem}`,
    };
  }

  if (percentual > 0) {
    return {
      percentual,
      texto: `Ganho de ${formatarNumero(percentual, 2)}% em relação ao ${origem}`,
    };
  }

  return {
    percentual,
    texto: `Sem perda ou ganho de peso em relação ao ${origem}`,
  };
}

function calcularImcPorPeso(peso) {
  const alturaMetros = getAlturaEmMetros();

  if (peso === null || !alturaMetros) return null;

  return peso / (alturaMetros * alturaMetros);
}

function getReavaliacao(index) {
  const data = formatarData(valor(`reavaliacaoData${index}`));
  const peso = numero(`reavaliacaoPeso${index}`);
  const imcReavaliacao = calcularImcPorPeso(peso);
  const indice = getIndicePesoInfo(peso);

  const preenchida = data !== "-" || peso !== null;

  if (!preenchida) return null;

  return {
    data,
    peso,
    imc: imcReavaliacao,
    indiceTexto: indice.texto,
  };
}

function getReavaliacaoTexto(index) {
  const item = getReavaliacao(index);

  if (!item) return "-";

  return [
    `Data: ${item.data}`,
    `Peso: ${item.peso === null ? "-" : formatarNumero(item.peso, 1) + " kg"}`,
    `IMC: ${item.imc === null ? "-" : formatarNumero(item.imc, 2) + " kg/m²"}`,
    `Índice de perda/ganho de peso: ${item.indiceTexto}`,
  ].join("; ");
}

function atualizarResumoReavaliacoes() {
  const referencia = getPesoReferenciaInfo();
  const indiceAtual = getIndicePesoAtualInfo();

  document.getElementById("resumoPesoReferencia").innerText =
    referencia.valor === null
      ? "Peso de referência para cálculo: informe o peso da internação"
      : `Peso de referência para cálculo: ${formatarNumero(referencia.valor, 1)} kg (${referencia.origem})`;

  document.getElementById("resumoIndicePesoAtual").innerText =
    indiceAtual.texto === "-"
      ? "Índice de perda/ganho de peso atual: -"
      : `Índice de perda/ganho de peso atual: ${indiceAtual.texto}`;

  [1, 2, 3].forEach((index) => {
    const peso = numero(`reavaliacaoPeso${index}`);
    const indice = getIndicePesoInfo(peso);
    const imcCalculado = calcularImcPorPeso(peso);

    document.getElementById(`reavaliacaoImc${index}`).value =
      imcCalculado === null ? "" : formatarNumero(imcCalculado, 2);

    document.getElementById(`resumoReavaliacao${index}`).innerText =
      indice.texto === "-"
        ? "Índice de perda/ganho de peso: -"
        : `Índice de perda/ganho de peso: ${indice.texto}`;
  });
}

function atualizarCamposCondicionais() {
  document.getElementById("campoMotivoIsolamento").style.display =
    valor("isolamento") === "Sim" ? "block" : "none";

  document.getElementById("campoTipoSuplementacao").style.display =
    valor("suplementacaoStatus") === "Sim" ? "block" : "none";

  document.getElementById("campoOutraSuplementacao").style.display =
    valor("suplementacaoStatus") === "Sim" &&
    valor("tipoSuplementacao") === "Outra"
      ? "block"
      : "none";

  document.getElementById("campoLocalEdema").style.display =
    valor("edema") === "Sim" ? "block" : "none";

  document.getElementById("campoDetalheOrientacaoAlta").style.display =
    valor("altaOrientacao") === "Com orientação realizada" ? "block" : "none";

  document.getElementById("campoTipoMaterialInformativo").style.display =
    valor("materialInformativo") === "Com material informativo entregue"
      ? "block"
      : "none";

  document.getElementById("campoAjusteDieta").style.display =
    valor("condutaDieta") === "Ajustar dieta" ? "block" : "none";

  document.getElementById("camposEstimativaMedidas").style.display =
    algumaMedidaEstimativaSelecionada() ? "block" : "none";
}

function atualizarCalculos() {
  const media = getMediaAceitacao();
  const classificacao = classificarAceitacao(media);
  const imc = getImc();
  const riscoNrs = getRiscoNrs();
  const necessidades = getNecessidades();

  document.getElementById("resumoAceitacao").innerText =
    media === null
      ? "Ingestão alimentar média: -"
      : `Ingestão alimentar média: ${formatarNumero(media, 1)}% | Classificação: ${classificacao}`;

  document.getElementById("resumoImc").innerText =
    imc === null
      ? "IMC no dia: -"
      : `IMC no dia: ${formatarNumero(imc, 2)} kg/m²`;

  const pesoEstimado = getPesoEstimadoInfo();
  const alturaEstimada = getAlturaEstimadaInfo();
  const linhasEstimativas = [];

  if (
    valor("tipoPeso") === "Estimado" ||
    valor("tipoPesoInternacao") === "Estimado"
  ) {
    linhasEstimativas.push(
      pesoEstimado.valor === null
        ? `Peso estimado: ${pesoEstimado.erro}`
        : `Peso estimado: ${formatarNumero(pesoEstimado.valor, 1)} kg | ${pesoEstimado.grupo} | Fórmula: ${pesoEstimado.formula}`,
    );
  }

  if (valor("tipoAltura") === "Estimada") {
    linhasEstimativas.push(
      alturaEstimada.valor === null
        ? `Altura estimada: ${alturaEstimada.erro}`
        : `Altura estimada: ${formatarNumero(alturaEstimada.valor, 1)} cm | ${alturaEstimada.grupo} | Fórmula: ${alturaEstimada.formula}`,
    );
  }

  document.getElementById("resumoEstimativas").innerText =
    linhasEstimativas.length ? linhasEstimativas.join("\n") : "Estimativas: -";

  document.getElementById("riscoNrs").value = riscoNrs;

  const partes = [];
  if (necessidades.kcalDia !== null)
    partes.push(`${formatarNumero(necessidades.kcalDia, 0)} kcal/dia`);
  if (necessidades.proteinasDia !== null)
    partes.push(
      `${formatarNumero(necessidades.proteinasDia, 1)} g de proteína/dia`,
    );
  if (necessidades.hidratacaoDia !== null)
    partes.push(`${formatarNumero(necessidades.hidratacaoDia, 0)} ml/dia`);

  document.getElementById("resumoNecessidades").innerText = partes.length
    ? `Necessidades estimadas: ${partes.join(" | ")}`
    : "Necessidades estimadas: -";

  atualizarResumoReavaliacoes();
}

function montarRefeicao(refeicao) {
  const percentual = numero(refeicao.id);
  return percentual === null ? "-" : `${formatarNumero(percentual, 0)}%`;
}

function montarComTipo(valorId, tipoId, unidade = "") {
  const principal = textoOuTraco(valorId);
  const tipo = textoOuTraco(tipoId);

  if (principal === "-" && tipo === "-") return "-";

  const valorComUnidade = principal === "-" ? "-" : `${principal}${unidade}`;
  return `${valorComUnidade} (${tipo})`;
}

function montarPesoComTipo(valorId, tipoId) {
  const pesoInformado = numero(valorId);
  const tipo = textoOuTraco(tipoId);

  if (pesoInformado !== null) {
    return `${formatarNumero(pesoInformado, 1)} kg (${tipo})`;
  }

  if (tipo === "Estimado") {
    const estimado = getPesoEstimadoInfo();

    if (estimado.valor !== null) {
      return `${formatarNumero(estimado.valor, 1)} kg (Estimado por fórmula)`;
    }

    return estimado.erro;
  }

  if (tipo !== "-") return `- (${tipo})`;

  return "-";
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

function getFormulaPesoTexto() {
  if (
    valor("tipoPeso") !== "Estimado" &&
    valor("tipoPesoInternacao") !== "Estimado"
  )
    return "-";

  const estimado = getPesoEstimadoInfo();

  if (estimado.valor === null) return estimado.erro;

  return `${estimado.grupo}: ${estimado.formula} = ${formatarNumero(estimado.valor, 1)} kg`;
}

function getFormulaAlturaTexto() {
  if (valor("tipoAltura") !== "Estimada") return "-";

  const estimada = getAlturaEstimadaInfo();

  if (estimada.valor === null) return estimada.erro;

  return `${estimada.grupo}: ${estimada.formula} = ${formatarNumero(estimada.valor, 1)} cm`;
}

function usarEstimativasNosCampos() {
  const pesoEstimado = getPesoEstimadoInfo();
  const alturaEstimada = getAlturaEstimadaInfo();

  if (pesoEstimado.valor !== null) {
    if (valor("tipoPeso") === "Estimado") {
      document.getElementById("peso").value = formatarNumero(
        pesoEstimado.valor,
        1,
      ).replace(",", ".");
    }

    if (valor("tipoPesoInternacao") === "Estimado") {
      document.getElementById("pesoInternacao").value = formatarNumero(
        pesoEstimado.valor,
        1,
      ).replace(",", ".");
    }
  }

  if (alturaEstimada.valor !== null && valor("tipoAltura") === "Estimada") {
    document.getElementById("altura").value = formatarNumero(
      alturaEstimada.valor,
      1,
    ).replace(",", ".");
  }

  atualizarCalculos();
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

function gerarEvolucao() {
  atualizarCamposCondicionais();
  atualizarCalculos();

  const linhas = [];

  const media = getMediaAceitacao();
  const classificacaoAceitacao = classificarAceitacao(media);
  const imc = getImc();
  const sintomas = getSelecionados("sintomas");
  const estrategias = getSelecionados("estrategias");
  const necessidades = getNecessidades();

  const isolamentoTexto =
    valor("isolamento") === "Sim"
      ? `Sim - ${textoOuTraco("motivoIsolamento")}`
      : textoOuTraco("isolamento");

  const edemaTexto =
    valor("edema") === "Sim"
      ? `Sim - ${textoOuTraco("localEdema")}`
      : textoOuTraco("edema");

  const ingestaoMediaTexto =
    media === null
      ? "-"
      : `${formatarNumero(media, 1)}% (${classificacaoAceitacao})`;

  const necessidadesTexto =
    [
      necessidades.kcalDia !== null
        ? `${formatarNumero(necessidades.kcalDia, 0)} kcal/dia`
        : null,
      necessidades.proteinasDia !== null
        ? `${formatarNumero(necessidades.proteinasDia, 1)} g proteína/dia`
        : null,
      necessidades.hidratacaoDia !== null
        ? `${formatarNumero(necessidades.hidratacaoDia, 0)} ml/dia`
        : null,
    ]
      .filter(Boolean)
      .join(" | ") || "-";

  const suplementacaoTexto = getSuplementacaoTexto();

  const evolucaoTexto = `Paciente com aceitação alimentar ${classificacaoAceitacao}, ingerindo aproximadamente ${media === null ? "-" : formatarNumero(media, 1) + "%"} das necessidades nutricionais; apresenta ${textoOuTraco("evolucaoQuadroClinico").toLowerCase()} do quadro clínico; ${getIntercorrenciasIntestinais()} intercorrências intestinais.`;

  adicionarLinhasDaSecao(linhas, "identificacao", [
    ["Nome", textoOuTraco("nome")],
    ["Idade", textoOuTraco("idade")],
    ["Sexo", textoOuTraco("sexo")],
    ["Leito", textoOuTraco("leito")],
    ["Data da internação", formatarData(valor("dataInternacao"))],
    ["Motivo da internação", textoOuTraco("motivoInternacao")],
    ["Isolamento", isolamentoTexto],
    ["Paciente em acompanhamento nutricional", textoOuTraco("acompanhamento")],
  ]);

  adicionarLinhasDaSecao(linhas, "dieta", [
    ["Consistência da dieta", textoOuTraco("consistenciaDieta")],
    ["Via de administração", textoOuTraco("viaAdministracao")],
  ]);

  adicionarLinhasDaSecao(linhas, "aceitacao", [
    [refeicoes[0].rotulo, montarRefeicao(refeicoes[0])],
    [refeicoes[1].rotulo, montarRefeicao(refeicoes[1])],
    [refeicoes[2].rotulo, montarRefeicao(refeicoes[2])],
    [refeicoes[3].rotulo, montarRefeicao(refeicoes[3])],
    [refeicoes[4].rotulo, montarRefeicao(refeicoes[4])],
    [refeicoes[5].rotulo, montarRefeicao(refeicoes[5])],
    ["Ingestão alimentar", ingestaoMediaTexto],
  ]);

  adicionarLinhasDaSecao(linhas, "suplementacao", [
    ["Suplementação", suplementacaoTexto],
  ]);

  adicionarLinhasDaSecao(linhas, "tolerancia", [
    [
      "Tolerância / sinais e sintomas",
      sintomas.length ? sintomas.join(", ") : "-",
    ],
    ["Está evacuando", textoOuTraco("evacuando")],
    ["Bristol", textoOuTraco("bristol")],
  ]);

  adicionarLinhasDaSecao(linhas, "antropometria", [
    ["Antropometria", textoOuTraco("antropometriaObs")],
    ["Peso atual", montarPesoComTipo("peso", "tipoPeso")],
    ["Altura", montarAlturaComTipo()],
    [
      "Peso na internação",
      montarPesoComTipo("pesoInternacao", "tipoPesoInternacao"),
    ],
    ["IMC no dia", imc === null ? "-" : `${formatarNumero(imc, 2)} kg/m²`],
    ["Índice de perda/ganho de peso atual", getIndicePesoAtualInfo().texto],
    ["Medidas estimadas - dados utilizados", getDadosEstimativaTexto()],
    ["Peso estimado - fórmula utilizada", getFormulaPesoTexto()],
    ["Altura estimada - fórmula utilizada", getFormulaAlturaTexto()],
  ]);

  adicionarLinhasDaSecao(linhas, "reavaliacoes", [
    ["Reavaliação 1", getReavaliacaoTexto(1)],
    ["Reavaliação 2", getReavaliacaoTexto(2)],
    ["Reavaliação 3", getReavaliacaoTexto(3)],
  ]);

  adicionarLinhasDaSecao(linhas, "nrs", [
    ["Triagem nutricional NRS - pontuação", textoOuTraco("pontuacaoNrs")],
    ["Triagem nutricional NRS - risco", getRiscoNrs()],
  ]);

  adicionarLinhasDaSecao(linhas, "clinico", [
    ["Dados laboratoriais relevantes", textoOuTraco("dadosLaboratoriais")],
    ["Exame físico nutricional", textoOuTraco("exameFisico")],
    ["Perda de massa muscular", textoOuTraco("perdaMassaMuscular")],
    ["Perda de gordura", textoOuTraco("perdaGordura")],
    ["Edema", edemaTexto],
  ]);

  adicionarLinhasDaSecao(linhas, "necessidades", [
    [
      "Calorias por kg",
      textoOuTraco("caloriasKg") === "-"
        ? "-"
        : `${textoOuTraco("caloriasKg")} kcal/kg`,
    ],
    [
      "Proteínas por kg",
      textoOuTraco("proteinasKg") === "-"
        ? "-"
        : `${textoOuTraco("proteinasKg")} g/kg`,
    ],
    [
      "Hidratação por kg",
      textoOuTraco("hidratacaoKg") === "-"
        ? "-"
        : `${textoOuTraco("hidratacaoKg")} ml/kg`,
    ],
    ["Necessidades calóricas estimadas", necessidadesTexto],
  ]);

  adicionarLinhasDaSecao(linhas, "evolucao", [
    ["Evolução", evolucaoTexto],
    ["Conduta nutricional", getCondutaNutricionalTexto()],
    ["Suplementação na conduta", suplementacaoTexto],
    ["Estratégias", estrategias.length ? estrategias.join(", ") : "-"],
    ["Monitorar aceitação e TGI", textoOuTraco("monitorarAceitacaoTgi")],
    [
      "Reavaliar em",
      textoOuTraco("reavaliarDias") === "-"
        ? "-"
        : `${textoOuTraco("reavaliarDias")} dias`,
    ],
    ["Observações da conduta", textoOuTraco("observacoesConduta")],
  ]);

  adicionarLinhasDaSecao(linhas, "alta", [
    ["Alta nutricional - orientação", getOrientacaoAltaTexto()],
    [
      "Alta nutricional - encaminhamento SES/AAPECAN",
      textoOuTraco("encaminhamento"),
    ],
    ["Alta nutricional - data", formatarData(valor("dataAlta"))],
    ["Alta nutricional - dieta prescrita", textoOuTraco("dietaPrescritaAlta")],
    ["Alta nutricional - material informativo", getMaterialInformativoTexto()],
  ]);

  adicionarLinhasDaSecao(linhas, "responsaveis", [
    ["Acadêmico de Nutrição", textoOuTraco("academico")],
    ["Nutricionista preceptora", textoOuTraco("preceptora")],
  ]);

  document.getElementById("resultado").value = linhas.join("\n");
}

async function copiarEvolucao() {
  const resultado = document.getElementById("resultado").value;

  if (!resultado.trim()) {
    alert("Gere a evolução antes de copiar.");
    return;
  }

  try {
    await navigator.clipboard.writeText(resultado);
    alert("Evolução copiada com sucesso.");
  } catch (error) {
    alert(
      "Não foi possível copiar automaticamente. Selecione o texto e copie manualmente.",
    );
  }
}

function limparTudo() {
  document.getElementById("formulario").reset();
  document.getElementById("ocultarVazios").checked = true;

  document.querySelectorAll(".include-section").forEach((input) => {
    input.checked = input.dataset.section !== "alta";
  });

  document.getElementById("resultado").value = "";
  atualizarCamposCondicionais();
  atualizarCalculos();
}

atualizarCamposCondicionais();
atualizarCalculos();

import * from "common.js";

function algumaMedidaEstimativaSelecionada() {
  return (
    valor("tipoPesoAtual") === "Estimado" || valor("tipoAltura") === "Estimada"
  );
}

function getPesoAtualParaCalculos() {
  const pesoInformado = numero("pesoAtual");

  if (pesoInformado !== null) return pesoInformado;

  if (valor("tipoPesoAtual") === "Estimado") {
    const estimado = getPesoEstimadoInfo();
    return estimado.valor;
  }

  return null;
}

function classificarImc(imc) {
  const idade = numero("idade");

  if (imc === null) return "-";

  if (idade !== null && idade >= 60) {
    if (imc < 22) return "Magreza";
    if (imc <= 27) return "Eutrofia";
    return "Excesso de peso";
  }

  if (imc < 16) return "Magreza Grau III";
  if (imc < 17) return "Magreza Grau II";
  if (imc < 18.5) return "Magreza Grau I";
  if (imc < 25) return "Eutrófico";
  if (imc < 30) return "Sobrepeso";
  if (imc < 35) return "Obesidade Grau I";
  if (imc < 40) return "Obesidade Grau II";
  return "Obesidade Grau III";
}

function getPerdaPesoInfo() {
  const pesoRecente = numero("pesoRecente");
  const pesoAtual = getPesoAtualParaCalculos();

  if (pesoRecente === null || pesoAtual === null) {
    return {
      percentual: null,
      texto: "-",
    };
  }

  const percentual = ((pesoRecente - pesoAtual) / pesoRecente) * 100;

  if (percentual > 0) {
    return {
      percentual,
      texto: `Perda de ${formatarNumero(percentual, 2)}% em relação ao peso recente/habitual`,
    };
  }

  if (percentual < 0) {
    return {
      percentual,
      texto: `Ganho de ${formatarNumero(Math.abs(percentual), 2)}% em relação ao peso recente/habitual`,
    };
  }

  return {
    percentual,
    texto: "Sem perda ou ganho de peso em relação ao peso recente/habitual",
  };
}

function getScoreIdade() {
  const idade = numero("idade");

  if (idade === null) return null;

  return idade >= 70 ? 1 : 0;
}

function getNrsInfo() {
  const scoreNutricional = numero("scoreNutricional");
  const scoreDoenca = numero("scoreDoenca");
  const scoreIdade = getScoreIdade();

  if (
    scoreNutricional === null ||
    scoreDoenca === null ||
    scoreIdade === null
  ) {
    return {
      total: null,
      scoreIdade,
      risco: "-",
    };
  }

  const total = scoreNutricional + scoreDoenca + scoreIdade;

  return {
    total,
    scoreIdade,
    risco: total >= 3 ? "Com risco nutricional" : "Sem risco nutricional",
  };
}

function getRealimentacaoInfo() {
  const fatoresA = getSelecionados("riscoA");
  const fatoresB = getSelecionados("riscoB");
  const fatoresC = getSelecionados("riscoC");

  let diagnostico = "Sem risco";

  if (fatoresC.length >= 1) {
    diagnostico = "Risco muito alto";
  } else if (fatoresB.length >= 1 || fatoresA.length >= 2) {
    diagnostico = "Risco alto";
  } else if (fatoresA.length === 1) {
    diagnostico = "Risco baixo";
  }

  return {
    diagnostico,
    fatoresA,
    fatoresB,
    fatoresC,
  };
}

function getSuplementacaoTexto() {
  const status = valor("suplementacaoStatus");

  if (!status) return "-";
  if (status === "Não") return "Não";

  if (status === "Outra") {
    const outra = textoOuTraco("outraSuplementacao");
    return outra === "-" ? "Outra" : `Outra - ${outra}`;
  }

  return status;
}

function montarPesoAtualTexto() {
  const pesoInformado = numero("pesoAtual");
  const tipo = textoOuTraco("tipoPesoAtual");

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

function getFormulaPesoTexto() {
  if (valor("tipoPesoAtual") !== "Estimado") return "-";

  const estimado = getPesoEstimadoInfo();

  if (estimado.valor === null) return estimado.erro;

  return `${estimado.grupo}: ${estimado.formula} = ${formatarNumero(estimado.valor, 1)} kg`;
}

function usarEstimativasNosCampos() {
  const pesoEstimado = getPesoEstimadoInfo();
  const alturaEstimada = getAlturaEstimadaInfo();

  if (pesoEstimado.valor !== null && valor("tipoPesoAtual") === "Estimado") {
    document.getElementById("pesoAtual").value = formatarNumero(
      pesoEstimado.valor,
      1,
    ).replace(",", ".");
  }

  if (alturaEstimada.valor !== null && valor("tipoAltura") === "Estimada") {
    document.getElementById("altura").value = formatarNumero(
      alturaEstimada.valor,
      1,
    ).replace(",", ".");
  }

  atualizarCalculos();
}

function atualizarCamposCondicionais() {
  document.getElementById("camposEstimativaMedidas").style.display =
    algumaMedidaEstimativaSelecionada() ? "block" : "none";

  document.getElementById("campoOutraSuplementacao").style.display =
    valor("suplementacaoStatus") === "Outra" ? "block" : "none";
}

function atualizarCalculos() {
  const imc = getImc();
  const classificacao = classificarImc(imc);
  const perdaPeso = getPerdaPesoInfo();
  const nrs = getNrsInfo();
  const realimentacao = getRealimentacaoInfo();
  const pesoEstimado = getPesoEstimadoInfo();
  const alturaEstimada = getAlturaEstimadaInfo();

  document.getElementById("resumoImc").innerText =
    imc === null
      ? "IMC: -"
      : `IMC: ${formatarNumero(imc, 2)} kg/m² | Classificação: ${classificacao}`;

  document.getElementById("resumoPerdaPeso").innerText =
    perdaPeso.texto === "-"
      ? "Perda/ganho de peso: -"
      : `Perda/ganho de peso: ${perdaPeso.texto}`;

  const linhasEstimativas = [];

  if (valor("tipoPesoAtual") === "Estimado") {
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

  document.getElementById("scoreIdade").value =
    nrs.scoreIdade === null ? "" : String(nrs.scoreIdade);

  document.getElementById("scoreNrsTotal").value =
    nrs.total === null ? "" : String(nrs.total);

  document.getElementById("riscoNrs").value =
    nrs.risco === "-" ? "" : nrs.risco;

  document.getElementById("resumoNrs").innerText =
    nrs.total === null
      ? "Triagem NRS: -"
      : `Triagem NRS: ${nrs.total} pontos | ${nrs.risco}`;

  document.getElementById("resumoRealimentacao").innerText =
    `Diagnóstico de risco de síndrome de realimentação: ${realimentacao.diagnostico}`;
}

function gerarAnamnese() {
  atualizarCamposCondicionais();
  atualizarCalculos();

  const linhas = [];
  const imc = getImc();
  const classificacao = classificarImc(imc);
  const perdaPeso = getPerdaPesoInfo();
  const nrs = getNrsInfo();
  const realimentacao = getRealimentacaoInfo();

  adicionarLinhasDaSecao(linhas, "identificacao", [
    ["Nome", textoOuTraco("nome")],
    ["Idade", textoOuTraco("idade")],
    ["Sexo", textoOuTraco("sexo")],
    ["Leito", textoOuTraco("leito")],
    ["Data da internação", formatarData(valor("dataInternacao"))],
    ["Data da anamnese", formatarData(valor("dataAnamnese"))],
    [
      "Motivo da internação / hipótese diagnóstica",
      textoOuTraco("motivoInternacao"),
    ],
    [
      "Lista de problemas / comorbidades",
      textoOuTraco("problemasComorbidades"),
    ],
    ["Sinais / sintomas", textoOuTraco("sinaisSintomas")],
  ]);

  adicionarLinhasDaSecao(linhas, "historiaAlimentar", [
    [
      "Consistência da dieta no domicílio",
      textoOuTraco("consistenciaDomicilio"),
    ],
    ["Intolerância / alergia alimentar", textoOuTraco("intoleranciaAlergia")],
    ["Consumo de leite / derivados", textoOuTraco("consumoLeiteDerivados")],
    ["Observações alimentares relevantes", textoOuTraco("observacaoAlimentar")],
  ]);

  adicionarLinhasDaSecao(linhas, "eliminacoes", [
    ["Diurese", textoOuTraco("diurese")],
    ["Evacuações", textoOuTraco("evacuacoes")],
    ["Mobilidade", textoOuTraco("mobilidade")],
    [
      "Observações sobre eliminações/mobilidade",
      textoOuTraco("obsEliminacoes"),
    ],
  ]);

  adicionarLinhasDaSecao(linhas, "antropometria", [
    ["Altura", montarAlturaComTipo()],
    [
      "Peso recente / habitual",
      textoOuTraco("pesoRecente") === "-"
        ? "-"
        : `${textoOuTraco("pesoRecente")} kg`,
    ],
    ["Tempo do peso recente", textoOuTraco("tempoPesoRecente")],
    ["Peso atual", montarPesoAtualTexto()],
    ["IMC", imc === null ? "-" : `${formatarNumero(imc, 2)} kg/m²`],
    ["Classificação do IMC", classificacao],
    ["Perda/ganho de peso", perdaPeso.texto],
    ["Medidas estimadas - dados utilizados", getDadosEstimativaTexto()],
    ["Peso estimado - fórmula utilizada", getFormulaPesoTexto()],
    ["Altura estimada - fórmula utilizada", getFormulaAlturaTexto()],
  ]);

  adicionarLinhasDaSecao(linhas, "nrs", [
    ["NRS - ingestão na última semana", textoOuTraco("ingestaoUltimaSemana")],
    ["NRS - score nutricional", textoOuTraco("scoreNutricional")],
    ["NRS - score doença", textoOuTraco("scoreDoenca")],
    [
      "NRS - score idade",
      nrs.scoreIdade === null ? "-" : String(nrs.scoreIdade),
    ],
    ["NRS - pontuação total", nrs.total === null ? "-" : String(nrs.total)],
    ["NRS - risco nutricional", nrs.risco],
  ]);

  adicionarLinhasDaSecao(linhas, "realimentacao", [
    [
      "Síndrome de realimentação - fatores A",
      realimentacao.fatoresA.length ? realimentacao.fatoresA.join(", ") : "-",
    ],
    [
      "Síndrome de realimentação - fatores B",
      realimentacao.fatoresB.length ? realimentacao.fatoresB.join(", ") : "-",
    ],
    [
      "Síndrome de realimentação - fatores C",
      realimentacao.fatoresC.length ? realimentacao.fatoresC.join(", ") : "-",
    ],
    [
      "Diagnóstico de risco de síndrome de realimentação",
      realimentacao.diagnostico,
    ],
  ]);

  adicionarLinhasDaSecao(linhas, "conduta", [
    ["Conduta nutricional", textoOuTraco("condutaNutricional")],
    ["Suplementação", getSuplementacaoTexto()],
    ["Observações", textoOuTraco("observacoes")],
  ]);

  adicionarLinhasDaSecao(linhas, "responsaveis", [
    ["Acadêmico de Nutrição", textoOuTraco("academico")],
    ["Nutricionista preceptora", textoOuTraco("preceptora")],
  ]);

  document.getElementById("resultado").value = linhas.join("\n");
}

async function copiarResultado() {
  const resultado = document.getElementById("resultado").value;

  if (!resultado.trim()) {
    alert("Gere a anamnese antes de copiar.");
    return;
  }

  try {
    await navigator.clipboard.writeText(resultado);
    alert("Anamnese copiada com sucesso.");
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
    input.checked = true;
  });

  document.getElementById("resultado").value = "";
  atualizarCamposCondicionais();
  atualizarCalculos();
}

atualizarCamposCondicionais();
atualizarCalculos();

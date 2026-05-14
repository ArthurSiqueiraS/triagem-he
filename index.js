function selecionarFicha(tipo) {
  const frameAnamnese = document.getElementById("frameAnamnese");
  const frameEvolucao = document.getElementById("frameEvolucao");
  const btnAnamnese = document.getElementById("btnAnamnese");
  const btnEvolucao = document.getElementById("btnEvolucao");
  const mostrarAnamnese = tipo === "anamnese";
  frameAnamnese.classList.toggle("active", mostrarAnamnese);
  frameEvolucao.classList.toggle("active", !mostrarAnamnese);
  btnAnamnese.classList.toggle("active", mostrarAnamnese);
  btnEvolucao.classList.toggle("active", !mostrarAnamnese);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

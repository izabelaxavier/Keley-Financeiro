const API_URL = "https://script.google.com/macros/s/AKfycbwLU8k1abFTiNDrmXdoOF4Kl2Aw87lDvQvFhFN6wS8J0VS_n-ePSzWYEveAk2--CVOasQ/exec";

// =====================
// ELEMENTOS (PROTEGIDO)
// =====================
const btnEntrada = document.getElementById("btnEntrada");
const btnSaida = document.getElementById("btnSaida");
const btnSalvarEntrada = document.getElementById("btnSalvarEntrada");

const produtoSelect = document.getElementById("produto");
const valor = document.getElementById("valor");
const formaPagamento = document.getElementById("formaPagamento");
const descricao = document.getElementById("descricao");

// 🆕 elementos de área/saída
const tituloSaida = document.getElementById("tituloSaida"); // input de texto (motivo do gasto)
const areaEntrada = document.getElementById("areaEntrada");
const areaSaida = document.getElementById("areaSaida");

let tipoLancamento = "Entrada";

// =====================
// MODAL
// =====================
btnEntrada?.addEventListener("click", () => {

    tipoLancamento = "Entrada";

    document.querySelector(".modal h2").innerText = "Nova Entrada";

    if (areaEntrada) areaEntrada.style.display = "block";
    if (areaSaida) areaSaida.style.display = "none";

    document.getElementById("modalEntrada").classList.add("mostrar");
});

btnSaida?.addEventListener("click", () => {

    tipoLancamento = "Saida";

    document.querySelector(".modal h2").innerText = "Nova Saída";

    if (areaEntrada) areaEntrada.style.display = "none";
    if (areaSaida) areaSaida.style.display = "block";

    document.getElementById("modalEntrada").classList.add("mostrar");
});

function fecharModal(){
    document.getElementById("modalEntrada").classList.remove("mostrar");
}

// =====================
// PRODUTOS
// =====================
if (produtoSelect) {
    produtoSelect.addEventListener("change", (e) => {
        valor.value = e.target.value;
    });
}

async function carregarProdutos() {

    const res = await fetch(API_URL + "?acao=produtos");
    const produtos = await res.json();

    if (!produtoSelect) return;

    produtoSelect.innerHTML = "";

    produtos.forEach(p => {

        const option = document.createElement("option");
        option.value = p.valor;
        option.textContent = `${p.nome} - R$ ${p.valor}`;
        option.dataset.nome = p.nome;
        option.dataset.categoria = p.categoria; // 🆕 guarda a categoria também

        produtoSelect.appendChild(option);
    });

    valor.value = produtoSelect.value;
}

// =====================
// SALVAR
// =====================
btnSalvarEntrada?.addEventListener("click", async () => {

    // 🆕 bloqueio de duplo clique
    if (btnSalvarEntrada.disabled) return;
    btnSalvarEntrada.disabled = true;
    btnSalvarEntrada.innerText = "Salvando...";

    let produtoTexto = "";
    let descricaoFinal = "";

    if (tipoLancamento === "Entrada") {

    const opcaoSelecionada = produtoSelect?.options[produtoSelect.selectedIndex];
    const nomeProduto = opcaoSelecionada?.dataset.nome || "";
    const categoriaProduto = opcaoSelecionada?.dataset.categoria || "";

    // 🆕 monta "Categoria - Nome", ex: "Bolo - 4 Leites 4kg"
    produtoTexto = categoriaProduto ? `${categoriaProduto} - ${nomeProduto}` : nomeProduto;

    descricaoFinal = descricao.value;

} else {

    produtoTexto = tituloSaida?.value || "";
    descricaoFinal = descricao.value || tituloSaida?.value || "";
}

    const url =
        API_URL +
        "?acao=" + (tipoLancamento === "Saida" ? "saida" : "") +
        "&produto=" + encodeURIComponent(produtoTexto) +
        "&descricao=" + encodeURIComponent(descricaoFinal) +
        "&valor=" + encodeURIComponent(valor.value || 0) +
        "&formaPagamento=" + encodeURIComponent(formaPagamento.value || "");

    try {

        const res = await fetch(url);
        const text = await res.text();

        if (text === "OK") {
            alert(tipoLancamento + " salva com sucesso!");
            fecharModal();
            carregarDashboard();
            carregarUltimosLancamentos();
        } else {
            alert("Erro: " + text);
        }

    } catch (err) {
        console.error(err);
        alert("Erro ao salvar.");

    } finally {
        // 🆕 reabilita o botão, dê certo ou erro
        btnSalvarEntrada.disabled = false;
        btnSalvarEntrada.innerText = "Salvar";
    }
});

// =====================
// DASHBOARD
// =====================
async function carregarDashboard() {

    const res = await fetch(API_URL + "?acao=dashboard");
    const dados = await res.json();

    document.getElementById("totalEntradas").innerText =
        "R$ " + Number(dados.entradas || 0).toFixed(2);

    document.getElementById("totalSaidas").innerText =
        "R$ " + Number(dados.saidas || 0).toFixed(2);

    document.getElementById("totalLucro").innerText =
        "R$ " + Number(dados.lucro || 0).toFixed(2);
}

// =====================
// ÚLTIMOS LANÇAMENTOS
// =====================
async function carregarUltimosLancamentos() {

    const res = await fetch(API_URL + "?acao=ultimos");
    const lancamentos = await res.json();

    const lista = document.getElementById("listaLancamentos");
    if (!lista) return;

    lista.innerHTML = "";

    if (lancamentos.length === 0) {
        lista.innerHTML = "<p>Nenhum lançamento ainda.</p>";
        return;
    }

    lancamentos.forEach(l => {

        const div = document.createElement("div");
        div.className = "item";

        const sinal = l.tipo === "Entrada" ? "+" : "-";
        const nomeItem = l.item || l.descricao || "Sem título";

        div.innerHTML = `
            <strong>${nomeItem}</strong>
            <span>${sinal} R$ ${l.valor.toFixed(2)}</span>
        `;

        lista.appendChild(div);
    });
}

// =====================
// INIT
// =====================
carregarProdutos();
carregarDashboard();
carregarUltimosLancamentos();
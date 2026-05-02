/* CONFIGURAÇÕES */
const CONFIG = {
  STORAGE_KEY: 'cep_history_v2',
  MAX_HISTORY_ITEMS: 50,
  API: cep => `https://viacep.com.br/ws/${cep}/json/`
};

/* ELEMENTOS DOM */
const form = document.getElementById('cepForm');
const input = document.getElementById('cepInput');
const result = document.getElementById('result');
const historyList = document.getElementById('historyList');

/* MÁSCARA AUTOMÁTICA CEP */
input.addEventListener('input', () => {

  /* remove tudo que não for número */
  let value = input.value.replace(/\D/g, '');

  /* limita a 8 dígitos */
  value = value.slice(0, 8);

  /* aplica máscara 00000-000 */
  value = value.replace(/(\d{5})(\d)/, '$1-$2');

  input.value = value;
});

/* BUSCA CEP (API) */
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  /* remove máscara */
  const cep = input.value.replace(/\D/g, '');

  /* validação */
  if (!/^[0-9]{8}$/.test(cep)) {
    result.innerHTML = "<span style='color:red'>CEP inválido</span>";
    return;
  }

  result.innerHTML = "Buscando...";

  try {

    /* requisição API ViaCEP */
    const res = await fetch(CONFIG.API(cep));
    const data = await res.json();

    /* erro CEP não encontrado */
    if (data.erro) {
      result.innerHTML = "<span style='color:red'>CEP não encontrado</span>";
      return;
    }

    /* exibe resultado */
    result.innerHTML = `
      <b>${data.cep}</b><br>
      ${data.logradouro}<br>
      ${data.bairro}<br>
      ${data.localidade} - ${data.uf}
    `;

    /* salva histórico */
    saveHistory(data);

  } catch (err) {
    result.innerHTML = "<span style='color:red'>Erro ao buscar CEP</span>";
  }
});

/* SALVAR HISTÓRICO */
function saveHistory(data) {

  let history = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEY)) || [];

  /* remove duplicados */
  history = history.filter(i => i.cep !== data.cep);

  /* adiciona novo no topo */
  history.unshift(data);

  /* limita tamanho */
  history = history.slice(0, CONFIG.MAX_HISTORY_ITEMS);

  localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(history));

  renderHistory();
}

/* RENDER HISTÓRICO */
function renderHistory() {

  const history = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEY)) || [];

  historyList.innerHTML = history.map(item =>
    `<li onclick="selectCEP('${item.cep}')">
      ${item.cep} - ${item.localidade}
    </li>`
  ).join('');
}

/* SELECIONAR CEP HISTÓRICO */
function selectCEP(cep) {
  input.value = cep;
  form.dispatchEvent(new Event('submit'));
}

/* INICIALIZAÇÃO */
renderHistory();

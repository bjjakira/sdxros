const form = document.getElementById("deck-form");
const deckInput = document.getElementById("deck-id");
const statusEl = document.getElementById("status");
const outputEl = document.getElementById("output");
const copyBtn = document.getElementById("copy-json");

const API_BASE = "https://api.xross-stars.com/v1/decks/";

const setStatus = (message, isError = false) => {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#dc2626" : "#0f172a";
};

const formatCardCode = (card) => {
  const code = card?.card_product?.code ?? "";
  const number = card?.card_number ?? "";
  if (!code || !number) {
    return card?.display_card_number ?? `CARD-${card?.id ?? "UNKNOWN"}`;
  }
  const padded = number.toString().padStart(3, "0");
  return `${code}-${padded}`;
};

const summarizeCards = (cards = []) => {
  const counts = new Map();
  cards.forEach((card) => {
    const key = formatCardCode(card);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return Object.fromEntries(counts.entries());
};

const buildDeckJson = (payload) => ({
  deck: {
    LEADER: summarizeCards(payload.leader),
    MAIN: summarizeCards(payload.deck),
    TACTICS: summarizeCards(payload.tactics),
  },
});

const submitHandler = async (event) => {
  event.preventDefault();
  const deckId = deckInput.value.trim();
  if (!deckId) {
    setStatus("デッキIDを入力してください。", true);
    return;
  }

  setStatus("取得中...", false);
  outputEl.textContent = "{}";
  form.querySelector("button").disabled = true;
  copyBtn.disabled = true;

  try {
    const response = await fetch(`${API_BASE}${encodeURIComponent(deckId)}`);
    if (!response.ok) {
      throw new Error(`APIエラー (${response.status})`);
    }

    const data = await response.json();
    const normalized = buildDeckJson(data);
    const jsonText = JSON.stringify(normalized, null, 2);
    outputEl.textContent = jsonText;
    copyBtn.disabled = false;
    setStatus("変換完了！", false);
  } catch (error) {
    console.error(error);
    setStatus(`エラー: ${error.message}`, true);
  } finally {
    form.querySelector("button").disabled = false;
  }
};

const copyJson = async () => {
  const text = outputEl.textContent.trim();
  if (!text || text === "{}") {
    setStatus("コピーする内容がありません。", true);
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    setStatus("クリップボードにコピーしました。", false);
  } catch (error) {
    console.error(error);
    setStatus("コピーに失敗しました。", true);
  }
};

form.addEventListener("submit", submitHandler);
copyBtn.addEventListener("click", copyJson);

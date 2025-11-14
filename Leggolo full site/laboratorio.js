/* ===========================
   CONFIGURAZIONE API
=========================== */
const API_KEY = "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";

/* ===========================
   ELEMENTI DELLA PAGINA
=========================== */
const generateBtn = document.getElementById("generateBtn");
const saveBtn = document.getElementById("saveBtn");
const statusBox = document.getElementById("status");
const mapContainer = document.getElementById("mapContainer");
const explanationBox = document.getElementById("explanationBox");

generateBtn.addEventListener("click", generateMap);
saveBtn.addEventListener("click", saveMapPNG);

/* ===========================
   GENERAZIONE MAPPA
=========================== */
async function generateMap() {
    const text = document.getElementById("userInput").value.trim();
    if (!text) {
        statusBox.textContent = "Inserisci un testo.";
        return;
    }

    statusBox.textContent = "Generazione in corso...";
    mapContainer.innerHTML = "";
    explanationBox.textContent = "Clicca un nodo per leggere la spiegazione.";

    /* ---- PROMPT INTELLIGENTE ---- */
    const prompt = `
Genera SOLO un JSON valido (nessun testo fuori dal JSON).

La struttura DEVE essere:

{
  "titolo": "",
  "spiegazione_titolo": "",
  
  "sottotitolo": "",
  "spiegazione_sottotitolo": "",
  
  "concetti": [
    {
      "nome": "",
      "spiegazione": "",
      "sotto_concetti": [
        {
          "nome": "",
          "spiegazione": ""
        }
      ]
    }
  ]
}

REGOLE IMPORTANTI:
- Tutte le spiegazioni devono essere approfondite, min 5–10 frasi.
- Nessun commento.
- Nessun markdown.
- Nessuna frase fuori dal JSON.

Testo da analizzare:
${text}
`;

    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + API_KEY
            },
            body: JSON.stringify({
                model: "llama-3.1-8b-instant",
                messages: [{ role: "user", content: prompt }],
                temperature: 0.3
            })
        });

        const data = await response.json();
        console.log("RISPOSTA:", data);

        if (!data.choices || !data.choices[0]?.message?.content) {
            statusBox.textContent = "Errore generazione.";
            return;
        }

        let raw = data.choices[0].message.content;
        raw = raw.replace(/```json/g, "").replace(/```/g, "");

        const json = JSON.parse(raw);

        buildMap(json);

        statusBox.textContent = "Fatto!";

    } catch (err) {
        console.error(err);
        statusBox.textContent = "Errore generazione.";
    }
}

/* ===========================
   COSTRUISCI MAPPA
=========================== */
function buildMap(data) {
    mapContainer.innerHTML = "";

    // TITOLI
    const titleNode = createNode(data.titolo, "node-title", data.spiegazione_titolo);
    mapContainer.appendChild(titleNode);

    const subtitleNode = createNode(data.sottotitolo, "node-subtitle", data.spiegazione_sottotitolo);
    mapContainer.appendChild(subtitleNode);

    // CONCETTI + SOTTOCONCETTI
    data.concetti.forEach(conc => {
        const concNode = createNode(conc.nome, "node-concept", conc.spiegazione);
        mapContainer.appendChild(concNode);

        conc.sotto_concetti.forEach(sc => {
            const scNode = createNode(sc.nome, "node-subconcept", sc.spiegazione);
            mapContainer.appendChild(scNode);
        });
    });
}

/* ===========================
   CREA NODO CLICCABILE
=========================== */
function createNode(text, className, explanation = null) {
    const div = document.createElement("div");
    div.className = "map-node " + className;
    div.textContent = text;

    if (explanation && explanation !== "") {
        div.addEventListener("click", () => {
            explanationBox.textContent = explanation;
        });
    }

    return div;
}

/* ===========================
   SALVA PNG
=========================== */
function saveMapPNG() {
    html2canvas(mapContainer).then(canvas => {
        const link = document.createElement("a");
        link.download = "leggolo_mappa.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
}

const PLAN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string" },
    style: { type: "string" },
    color: {
      type: "object", additionalProperties: false,
      properties: {
        exposure: { type: "number" }, contrast: { type: "number" },
        saturation: { type: "number" }, temperature: { type: "number" },
        look: { type: "string" }
      },
      required: ["exposure", "contrast", "saturation", "temperature", "look"]
    },
    cuts: {
      type: "array", items: {
        type: "object", additionalProperties: false,
        properties: { start: { type: "number" }, end: { type: "number" }, reason: { type: "string" } },
        required: ["start", "end", "reason"]
      }
    },
    transitions: {
      type: "array", items: {
        type: "object", additionalProperties: false,
        properties: { at_seconds: { type: "number" }, type: { type: "string", enum: ["cut", "dissolve", "fade", "zoom", "whip_pan"] }, duration: { type: "number" }, reason: { type: "string" } },
        required: ["at_seconds", "type", "duration", "reason"]
      }
    },
    audio: {
      type: "object", additionalProperties: false,
      properties: { music_sync: { type: "boolean" }, fade_in: { type: "number" }, fade_out: { type: "number" }, notes: { type: "string" } },
      required: ["music_sync", "fade_in", "fade_out", "notes"]
    },
    titles: {
      type: "array", items: {
        type: "object", additionalProperties: false,
        properties: { at_seconds: { type: "number" }, duration: { type: "number" }, text: { type: "string" }, style: { type: "string" } },
        required: ["at_seconds", "duration", "text", "style"]
      }
    }
  },
  required: ["summary", "style", "color", "cuts", "transitions", "audio", "titles"]
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.OPENAI_API_KEY || !env.OPENAI_MODEL) {
    return json({ error: "Configuração em falta. Define OPENAI_API_KEY e OPENAI_MODEL nos secrets/variáveis do backend." }, 503);
  }

  let body;
  try { body = await request.json(); } catch { return json({ error: "Pedido JSON inválido." }, 400); }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 2000) : "";
  const duration = Number(body.duration);
  const width = Number(body.width);
  const height = Number(body.height);
  const frames = Array.isArray(body.frames) ? body.frames.slice(0, 8) : [];
  if (!prompt) return json({ error: "Escreve o resultado cinematográfico que pretendes." }, 400);
  if (!Number.isFinite(duration) || duration <= 0 || duration > 3600) return json({ error: "Duração do vídeo inválida." }, 400);
  if (!frames.length) return json({ error: "Não foram recebidos fotogramas para análise." }, 400);
  if (frames.some(f => typeof f !== "string" || !f.startsWith("data:image/jpeg;base64,") || f.length > 450000)) {
    return json({ error: "Fotogramas inválidos ou demasiado grandes. Tenta novamente." }, 400);
  }

  const content = [
    { type: "input_text", text: [
      "És o NOOBY AI, assistente de realização e edição cinematográfica.",
      "Analisa os fotogramas fornecidos como amostras visuais do mesmo vídeo.",
      "Cria um plano de edição executável, realista e coerente com a duração indicada.",
      "Não afirmes que ouviste música: só recomenda sincronização se existir áudio informado.",
      "Não inventes acontecimentos entre fotogramas. Usa cortes e transições conservadores quando houver incerteza.",
      "Os valores de exposição, contraste e saturação são multiplicadores percentuais: 100 significa neutro; limita exposição a 70-130, contraste a 70-140 e saturação a 70-135.",
      "Os tempos de cortes, transições e títulos devem estar dentro da duração do vídeo. Não cries cortes com duração negativa.",
      "Devolve uma proposta profissional em português, sem texto adicional fora do JSON.",
      "Duração (segundos): " + duration + ". Resolução de origem: " + width + "x" + height + ".",
      "Instrução do utilizador: " + prompt
    ].join("\n") }
  ];
  for (let i = 0; i < frames.length; i++) {
    content.push({ type: "input_text", text: "Fotograma de amostra " + (i + 1) + " de " + frames.length });
    content.push({ type: "input_image", image_url: frames[i], detail: "low" });
  }

  let upstream;
  try {
    upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: env.OPENAI_MODEL,
        input: [{ role: "user", content }],
        text: { format: { type: "json_schema", name: "nooby_cinematic_edit_plan", strict: true, schema: PLAN_SCHEMA } },
        max_output_tokens: 1800
      })
    });
  } catch {
    return json({ error: "Não foi possível contactar o serviço de IA. Verifica a ligação e tenta novamente." }, 502);
  }

  const raw = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    return json({ error: raw.error?.message || "O serviço de IA recusou o pedido." }, upstream.status === 429 ? 429 : 502);
  }

  let output = raw.output_text;
  if (!output && Array.isArray(raw.output)) {
    output = raw.output.flatMap(item => item.content || []).filter(part => part.type === "output_text").map(part => part.text).join("");
  }
  if (!output) return json({ error: "A IA não devolveu um plano válido. Tenta novamente." }, 502);

  try {
    const plan = JSON.parse(output);
    const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n) || min));
    plan.color.exposure = clamp(plan.color.exposure, 70, 130);
    plan.color.contrast = clamp(plan.color.contrast, 70, 140);
    plan.color.saturation = clamp(plan.color.saturation, 70, 135);
    plan.cuts = plan.cuts.filter(c => c.start >= 0 && c.end > c.start && c.end <= duration).slice(0, 30);
    plan.transitions = plan.transitions.filter(t => t.at_seconds >= 0 && t.at_seconds <= duration).slice(0, 30);
    plan.titles = plan.titles.filter(t => t.at_seconds >= 0 && t.at_seconds <= duration).slice(0, 20);
    return json({ plan, provider: "openai-responses", model: env.OPENAI_MODEL });
  } catch {
    return json({ error: "A resposta da IA não passou na validação do plano." }, 502);
  }
}

export async function onRequestGet() {
  return json({ service: "NOOBY AI Planner", status: "online", configured: false, note: "O endpoint está activo. A configuração de IA é validada no POST." });
}

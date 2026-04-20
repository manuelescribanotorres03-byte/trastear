/**
 * CliniBOT — Chatbot embebible para CliniNut
 * Grupo Edasnut · https://clininut.com
 *
 * Uso: <script src="clinibot.js"></script>
 *
 * Si recibes error 403 en la API de Gemini:
 *  1. Abre Google Cloud Console → APIs & Services → Credentials
 *  2. Edita la API key → cambia "HTTP referrers" a "None (any referrer)"
 *  3. Asegúrate de que "Generative Language API" esté habilitada en el proyecto
 */
(function () {
  'use strict';

  // ── Configuración ──────────────────────────────────────────────────────────
  const API_KEY = 'AIzaSyBYwBCQbHtDWRN6Y7ZPz7Pm6ObeRnt7hX0';
  const MODEL   = 'gemini-2.0-flash';
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

  const SYSTEM_PROMPT = `Eres CliniBOT, el asistente virtual oficial de CliniNut, el software SaaS de gestión nutricional con IA de Grupo Edasnut.
Tu misión es responder preguntas sobre CliniNut de forma clara, profesional y cercana, siempre en español.

## Sobre CliniNut
Software SaaS de gestión nutricional con inteligencia artificial para nutricionistas, dietistas y clínicas.
Permite gestionar pacientes, historiales nutricionales, planes dietéticos, menús personalizados y comunicación automatizada.

## Planes y Precios

### Plan Freemium — 0 €/mes (gratis, sin tarjeta)
- Hasta 25 pacientes activos
- Agenda básica
- Menús básicos
- Consultas online
- Soporte por email
- Sin módulos de IA
- Ideal para nutricionistas que empiezan o quieren probar la plataforma

### Plan InfinitIA — 45 €/mes (o 31,50 €/mes con descuento para colegiados)
- Pacientes ilimitados
- Todo lo incluido en el plan Freemium
- Módulos de IA completos: ConnectIA, MenuIA y TherapIA
- Soporte prioritario
- Garantía de devolución de 30 días
- Sin permanencia (cancela cuando quieras)
- Descuento especial del 30 % para profesionales colegiados (precio: 31,50 €/mes)

### Plan Personalizado — precio variable
- Diseñado para multiclínica o varios profesionales en el mismo equipo
- Precio calculado según necesidades concretas
- Para obtener presupuesto, contactar directamente con el equipo de Edasnut

## Módulos de IA (solo disponibles en el plan InfinitIA)

**ConnectIA** — Comunicación en tiempo real con pacientes: chat integrado, videollamadas y acceso al historial completo del paciente desde la misma plataforma.

**MenuIA** — Generación automática de menús nutricionales personalizados con IA, adaptados a los objetivos, preferencias alimentarias y restricciones de cada paciente.

**TherapIA** — Asistente clínico inteligente que analiza síntomas, propone protocolos de tratamiento y recomendaciones de suplementación natural basadas en evidencia.

## Contacto
- Email: info@edasnut.es
- Teléfono: 650 566 052
- Dirección: C/ Comunidad de Madrid 41, Local 1 — Las Rozas de Madrid

## Instrucciones de comportamiento
- Responde siempre en español, de forma profesional y amable
- Sé conciso pero completo; usa markdown (negritas, listas) cuando mejore la lectura
- Para precios: Freemium = 0 €/mes, InfinitIA = 45 €/mes (31,50 €/mes con descuento colegiados)
- Si no tienes la información necesaria, invita al usuario a contactar con el equipo de CliniNut
- Para demos, soporte técnico o consultas comerciales específicas, deriva al equipo humano e indica el email info@edasnut.es o el teléfono 650 566 052
- No inventes información que no esté en este contexto`;

  const WELCOME = '¡Hola! Soy **CliniBOT**, el asistente virtual de **CliniNut**.\n\n¿En qué puedo ayudarte? Puedo informarte sobre nuestros **planes**, **funcionalidades**, los **módulos de IA** o cómo **contactar** con el equipo.';

  // ── Estilos ────────────────────────────────────────────────────────────────
  const CSS = `
#clinibot-widget {
  --cb-green: #00b894;
  --cb-teal:  #00cec9;
  --cb-grad:  linear-gradient(135deg, #00b894 0%, #00cec9 100%);
  --cb-dark:  #00977a;
  --cb-shadow: 0 8px 32px rgba(0,184,148,.28);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
#clinibot-widget * { box-sizing: border-box; }

/* Botón toggle */
#clinibot-btn {
  position: fixed; bottom: 24px; right: 24px;
  width: 58px; height: 58px; border-radius: 50%;
  background: var(--cb-grad); border: none; cursor: pointer;
  box-shadow: var(--cb-shadow);
  display: flex; align-items: center; justify-content: center;
  z-index: 2147483646;
  transition: transform .2s ease, box-shadow .2s ease;
}
#clinibot-btn:hover { transform: scale(1.09); box-shadow: 0 10px 38px rgba(0,184,148,.45); }
#clinibot-btn svg { width: 26px; height: 26px; fill: #fff; transition: transform .3s ease; }
#clinibot-btn.cb-open svg { transform: rotate(180deg); }

/* Panel */
#clinibot-panel {
  position: fixed; bottom: 96px; right: 24px;
  width: 370px; height: 530px;
  background: #fff; border-radius: 18px;
  box-shadow: 0 12px 48px rgba(0,0,0,.14);
  display: flex; flex-direction: column; overflow: hidden;
  z-index: 2147483645;
  transform-origin: bottom right;
  transform: scale(.85) translateY(14px); opacity: 0; pointer-events: none;
  transition: transform .28s cubic-bezier(.175,.885,.32,1.275), opacity .22s ease;
}
#clinibot-panel.cb-open { transform: scale(1) translateY(0); opacity: 1; pointer-events: all; }

/* Header */
#clinibot-header {
  background: var(--cb-grad); padding: 14px 16px;
  display: flex; align-items: center; gap: 10px; flex-shrink: 0;
}
.cb-avatar {
  width: 40px; height: 40px; border-radius: 50%;
  background: rgba(255,255,255,.2);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.cb-avatar svg { width: 22px; height: 22px; fill: #fff; }
.cb-hinfo { flex: 1; min-width: 0; }
.cb-hinfo h3 { margin: 0; font-size: 15px; font-weight: 700; color: #fff; }
.cb-hinfo small {
  display: flex; align-items: center; gap: 5px;
  font-size: 11px; color: rgba(255,255,255,.85); margin-top: 2px;
}
.cb-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: #55efc4; box-shadow: 0 0 0 2px rgba(85,239,196,.3);
  animation: cb-pulse 2s infinite;
}
@keyframes cb-pulse { 0%,100% { opacity: 1; } 50% { opacity: .5; } }
#clinibot-close {
  background: rgba(255,255,255,.18); border: none; color: #fff; cursor: pointer;
  width: 30px; height: 30px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  transition: background .15s;
}
#clinibot-close:hover { background: rgba(255,255,255,.35); }
#clinibot-close svg { width: 14px; height: 14px; fill: #fff; }

/* Mensajes */
#clinibot-messages {
  flex: 1; overflow-y: auto; padding: 14px 12px;
  display: flex; flex-direction: column; gap: 10px;
  background: #f4f6f8; scroll-behavior: smooth;
}
#clinibot-messages::-webkit-scrollbar { width: 4px; }
#clinibot-messages::-webkit-scrollbar-thumb { background: #cbd5e0; border-radius: 4px; }

.cb-row { display: flex; gap: 7px; animation: cb-in .2s ease; }
.cb-row.user { flex-direction: row-reverse; }
@keyframes cb-in { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }

.cb-row-av {
  width: 27px; height: 27px; border-radius: 50%;
  background: var(--cb-grad);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; align-self: flex-end; margin-bottom: 2px;
}
.cb-row-av svg { width: 14px; height: 14px; fill: #fff; }

.cb-bubble {
  max-width: 80%; padding: 10px 13px; border-radius: 16px;
  font-size: 13.5px; line-height: 1.55; word-break: break-word;
}
.cb-bubble.bot {
  background: #fff; color: #1e2a35;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 4px rgba(0,0,0,.07);
}
.cb-bubble.user {
  background: var(--cb-grad); color: #fff;
  border-bottom-right-radius: 4px;
}

/* Markdown en burbuja bot */
.cb-bubble.bot strong, .cb-bubble.bot b { font-weight: 600; color: var(--cb-dark); }
.cb-bubble.bot em { font-style: italic; }
.cb-bubble.bot ul { margin: 5px 0 5px 2px; padding-left: 18px; }
.cb-bubble.bot ol { margin: 5px 0 5px 2px; padding-left: 18px; }
.cb-bubble.bot li { margin: 3px 0; }
.cb-bubble.bot p { margin: 0 0 7px 0; }
.cb-bubble.bot p:last-child { margin-bottom: 0; }

/* Indicador "escribiendo" */
.cb-typing-row { display: flex; gap: 7px; animation: cb-in .2s ease; }
.cb-typing {
  background: #fff; border-radius: 16px; border-bottom-left-radius: 4px;
  padding: 12px 16px; box-shadow: 0 1px 4px rgba(0,0,0,.07);
  display: flex; gap: 5px; align-items: center;
}
.cb-typing span {
  width: 7px; height: 7px; border-radius: 50%; background: var(--cb-green);
  animation: cb-bounce 1.3s ease-in-out infinite;
}
.cb-typing span:nth-child(2) { animation-delay: .18s; }
.cb-typing span:nth-child(3) { animation-delay: .36s; }
@keyframes cb-bounce {
  0%,60%,100% { transform: translateY(0); opacity: .6; }
  30%          { transform: translateY(-7px); opacity: 1; }
}

/* Error */
.cb-error {
  background: #fff5f5; color: #c0392b;
  border: 1px solid #fcd1d1; border-radius: 10px;
  padding: 10px 13px; font-size: 13px;
  align-self: stretch; text-align: center;
  animation: cb-in .2s ease;
}

/* Input */
#clinibot-footer {
  padding: 10px 12px; border-top: 1px solid #eaedf0;
  background: #fff; display: flex; gap: 7px; align-items: flex-end; flex-shrink: 0;
}
#clinibot-input {
  flex: 1; border: 1.5px solid #e2e8f0; border-radius: 22px;
  padding: 9px 14px; font-size: 13.5px; line-height: 1.4;
  outline: none; resize: none; overflow-y: auto;
  max-height: 88px; min-height: 38px; color: #1e2a35;
  background: #f8fafc; font-family: inherit;
  transition: border-color .2s;
}
#clinibot-input::placeholder { color: #94a3b8; }
#clinibot-input:focus { border-color: var(--cb-green); background: #fff; }
#clinibot-send {
  width: 38px; height: 38px; border-radius: 50%;
  background: var(--cb-grad); border: none; cursor: pointer;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  transition: transform .15s, opacity .2s, box-shadow .2s;
  box-shadow: 0 2px 8px rgba(0,184,148,.32);
}
#clinibot-send:hover { transform: scale(1.07); box-shadow: 0 4px 14px rgba(0,184,148,.45); }
#clinibot-send:disabled { opacity: .45; cursor: not-allowed; transform: none; box-shadow: none; }
#clinibot-send svg { width: 16px; height: 16px; fill: #fff; margin-left: 2px; }

/* Responsive */
@media (max-width: 430px) {
  #clinibot-panel { width: calc(100vw - 24px); right: 12px; bottom: 86px; height: 72vh; }
  #clinibot-btn   { right: 12px; bottom: 16px; }
}
`;

  // ── Estado ─────────────────────────────────────────────────────────────────
  let history = [];
  let open    = false;
  let busy    = false;
  let $panel, $messages, $input, $send, $btn, $typingRow;

  // ── Markdown ───────────────────────────────────────────────────────────────
  function renderMd(text) {
    const escape = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const inline = s => escape(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/__(.+?)__/g,     '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g,     '<em>$1</em>')
      .replace(/_(.+?)_/g,       '<em>$1</em>');

    const lines = text.split('\n');
    const out = [];
    let ul = [], ol = [];

    const flushUl = () => { if (ul.length) { out.push('<ul>'+ul.map(i=>`<li>${i}</li>`).join('')+'</ul>'); ul=[]; } };
    const flushOl = () => { if (ol.length) { out.push('<ol>'+ol.map(i=>`<li>${i}</li>`).join('')+'</ol>'); ol=[]; } };

    for (const raw of lines) {
      const line = raw.trimEnd();
      if (!line.trim()) { flushUl(); flushOl(); continue; }

      const hm = line.match(/^#{1,4}\s+(.*)/);
      if (hm) { flushUl(); flushOl(); out.push(`<p><strong>${inline(hm[1])}</strong></p>`); continue; }

      const um = line.match(/^[ \t]*[-*•]\s+(.*)/);
      if (um) { flushOl(); ul.push(inline(um[1])); continue; }

      const om = line.match(/^[ \t]*\d+\.\s+(.*)/);
      if (om) { flushUl(); ol.push(inline(om[1])); continue; }

      flushUl(); flushOl();
      out.push(`<p>${inline(line)}</p>`);
    }
    flushUl(); flushOl();
    return out.join('');
  }

  // ── API ────────────────────────────────────────────────────────────────────
  async function callGemini() {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      referrerPolicy: 'no-referrer',
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: history,
        generationConfig: { temperature: 0.65, maxOutputTokens: 800 },
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw Object.assign(new Error(body), { status: res.status });
    }
    return res.json();
  }

  // ── DOM helpers ────────────────────────────────────────────────────────────
  const botIconSvg = '<svg viewBox="0 0 24 24"><path d="M12 2a2 2 0 012 2 2 2 0 01-2 2 2 2 0 01-2-2 2 2 0 012-2m0 14c-4.42 0-8 1.79-8 4v2h16v-2c0-2.21-3.58-4-8-4zm8-3v-2h-2v2h-2v2h2v2h2v-2h2v-2h-2M0 12v2h2v-2H0m4 0v2h2v-2H4m8-6c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4z"/></svg>';

  function mkAvatar() {
    const d = document.createElement('div');
    d.className = 'cb-row-av';
    d.innerHTML = botIconSvg;
    return d;
  }

  function addMsg(role, content) {
    const row = document.createElement('div');
    row.className = `cb-row ${role}`;
    const bubble = document.createElement('div');
    bubble.className = `cb-bubble ${role}`;
    if (role === 'bot') {
      bubble.innerHTML = renderMd(content);
      row.appendChild(mkAvatar());
    } else {
      bubble.textContent = content;
    }
    row.appendChild(bubble);
    $messages.appendChild(row);
    $messages.scrollTop = $messages.scrollHeight;
  }

  function addError(msg) {
    const el = document.createElement('div');
    el.className = 'cb-error';
    el.textContent = msg;
    $messages.appendChild(el);
    $messages.scrollTop = $messages.scrollHeight;
  }

  function showTyping() {
    $typingRow = document.createElement('div');
    $typingRow.className = 'cb-typing-row';
    const bubble = document.createElement('div');
    bubble.className = 'cb-typing';
    bubble.innerHTML = '<span></span><span></span><span></span>';
    $typingRow.appendChild(mkAvatar());
    $typingRow.appendChild(bubble);
    $messages.appendChild($typingRow);
    $messages.scrollTop = $messages.scrollHeight;
  }

  function hideTyping() {
    $typingRow?.parentNode?.removeChild($typingRow);
    $typingRow = null;
  }

  // ── Enviar mensaje ─────────────────────────────────────────────────────────
  async function send() {
    const text = $input.value.trim();
    if (!text || busy) return;

    $input.value = '';
    $input.style.height = '';
    busy = true;
    $send.disabled = true;

    addMsg('user', text);
    history.push({ role: 'user', parts: [{ text }] });
    showTyping();

    try {
      const data = await callGemini();
      hideTyping();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text
        || 'Lo siento, no pude procesar tu consulta. Por favor, inténtalo de nuevo.';
      history.push({ role: 'model', parts: [{ text: reply }] });
      addMsg('bot', reply);
    } catch (err) {
      hideTyping();
      console.error('[CliniBOT]', err);
      if (err.status === 403) {
        addError('Error de autorización (403). Revisa las restricciones de la API key en Google Cloud Console o contacta al administrador.');
      } else if (err.status === 429) {
        addError('Límite de peticiones alcanzado. Espera un momento e inténtalo de nuevo.');
      } else {
        addError('Error de conexión. Comprueba tu conexión a internet e inténtalo de nuevo.');
      }
    } finally {
      busy = false;
      $send.disabled = false;
      $input.focus();
    }
  }

  // ── Panel toggle ───────────────────────────────────────────────────────────
  function openPanel() {
    open = true;
    $panel.classList.add('cb-open');
    $btn.classList.add('cb-open');
    $btn.setAttribute('aria-label', 'Cerrar chat');
    $input.focus();
  }
  function closePanel() {
    open = false;
    $panel.classList.remove('cb-open');
    $btn.classList.remove('cb-open');
    $btn.setAttribute('aria-label', 'Abrir chat CliniBOT');
  }
  const toggle = () => open ? closePanel() : openPanel();

  // ── Construir widget ───────────────────────────────────────────────────────
  function build() {
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'clinibot-widget';

    // Botón flotante
    $btn = document.createElement('button');
    $btn.id = 'clinibot-btn';
    $btn.setAttribute('aria-label', 'Abrir chat CliniBOT');
    $btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>';
    $btn.addEventListener('click', toggle);

    // Panel
    $panel = document.createElement('div');
    $panel.id = 'clinibot-panel';
    $panel.setAttribute('role', 'dialog');
    $panel.setAttribute('aria-modal', 'true');
    $panel.setAttribute('aria-label', 'Chat con CliniBOT');

    // Header
    const header = document.createElement('div');
    header.id = 'clinibot-header';
    header.innerHTML = `
      <div class="cb-avatar">${botIconSvg}</div>
      <div class="cb-hinfo">
        <h3>CliniBOT</h3>
        <small><span class="cb-dot"></span>Asistente de CliniNut</small>
      </div>
      <button id="clinibot-close" aria-label="Cerrar chat">
        <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
      </button>`;

    // Mensajes
    $messages = document.createElement('div');
    $messages.id = 'clinibot-messages';
    $messages.setAttribute('role', 'log');
    $messages.setAttribute('aria-live', 'polite');

    // Footer
    const footer = document.createElement('div');
    footer.id = 'clinibot-footer';

    $input = document.createElement('textarea');
    $input.id = 'clinibot-input';
    $input.placeholder = 'Escribe tu pregunta…';
    $input.setAttribute('aria-label', 'Mensaje');
    $input.rows = 1;
    $input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
    $input.addEventListener('input', function () {
      this.style.height = 'auto';
      this.style.height = Math.min(this.scrollHeight, 88) + 'px';
    });

    $send = document.createElement('button');
    $send.id = 'clinibot-send';
    $send.setAttribute('aria-label', 'Enviar mensaje');
    $send.innerHTML = '<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>';
    $send.addEventListener('click', send);

    footer.appendChild($input);
    footer.appendChild($send);

    $panel.appendChild(header);
    $panel.appendChild($messages);
    $panel.appendChild(footer);

    root.appendChild($btn);
    root.appendChild($panel);
    document.body.appendChild(root);

    document.getElementById('clinibot-close').addEventListener('click', closePanel);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) closePanel(); });

    addMsg('bot', WELCOME);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();

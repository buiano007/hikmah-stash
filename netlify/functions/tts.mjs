import crypto from "node:crypto";

// Public Microsoft Edge Read-Aloud client identifier (non-secret)
const EDGE_CLIENT_ID = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const CHROMIUM_FULL_VERSION = "130.0.2849.68";
const SEC_MS_GEC_VERSION = `1-${CHROMIUM_FULL_VERSION}`;
const EDGE_WS_BASE =
  "wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1";

function computeSecMsGec() {
  const unixSec = Math.floor(Date.now() / 1000);
  const winSec = unixSec + 11644473600;
  const roundedSec = winSec - (winSec % 300);
  const ticks = `${roundedSec}0000000`;
  return crypto
    .createHash("sha256")
    .update(`${ticks}${EDGE_CLIENT_ID}`)
    .digest("hex")
    .toUpperCase();
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function resolveVoiceConfig(body) {
  const lang = String(body.lang || "").trim().toUpperCase();
  const requestedVoice = String(body.voice || "").trim();
  const requestedRate = String(body.rate || "").trim();

  if (lang === "AR") {
    return {
      voice: requestedVoice || "ar-SA-HamedNeural",
      rate: requestedRate || "-10%",
      xmlLang: "ar-SA",
    };
  }
  if (lang === "SW") {
    return {
      voice: requestedVoice || "sw-TZ-DaudiNeural",
      rate: requestedRate || "-6%",
      xmlLang: "sw-TZ",
    };
  }
  const voice = requestedVoice || "en-US-AndrewMultilingualNeural";
  const xmlLang = voice.startsWith("ar-")
    ? "ar-SA"
    : voice.startsWith("sw-")
      ? "sw-TZ"
      : "en-US";
  return {
    voice,
    rate: requestedRate || (xmlLang === "ar-SA" ? "-10%" : "-6%"),
    xmlLang,
  };
}

function synthesizeEdgeAudio(text, voice, rate, xmlLang) {
  return new Promise((resolve, reject) => {
    const connId = crypto.randomBytes(16).toString("hex");
    const secMsGec = computeSecMsGec();
    const wsUrl = `${EDGE_WS_BASE}?TrustedClientToken=${EDGE_CLIENT_ID}&ConnectionId=${connId}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}`;

    const chunks = [];
    let settled = false;

    const finish = (err, data) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        if (ws && ws.readyState === WebSocket.OPEN) ws.close();
      } catch {
        // ignore close error
      }
      if (err) reject(err);
      else resolve(data || new Uint8Array());
    };

    const timer = setTimeout(
      () => finish(new Error("Edge TTS synthesis timed out")),
      15000
    );

    let ws;
    try {
      ws = new WebSocket(wsUrl, {
        headers: {
          Pragma: "no-cache",
          "Cache-Control": "no-cache",
          Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0",
        },
      });
      ws.binaryType = "arraybuffer";
    } catch (err) {
      finish(err instanceof Error ? err : new Error(String(err)));
      return;
    }

    ws.addEventListener("open", () => {
      const ts = new Date().toUTCString();
      const configMsg =
        `X-Timestamp:${ts}\r\n` +
        `Content-Type:application/json; charset=utf-8\r\n` +
        `Path:speech.config\r\n\r\n` +
        `{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}`;
      ws.send(configMsg);

      const reqId = crypto.randomBytes(16).toString("hex");
      const ssml =
        `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${escapeXml(xmlLang)}'>` +
        `<voice name='${escapeXml(voice)}'><prosody pitch='+0Hz' rate='${escapeXml(rate)}' volume='+0%'>` +
        `${escapeXml(text)}</prosody></voice></speak>`;
      const ssmlMsg =
        `X-RequestId:${reqId}\r\n` +
        `Content-Type:application/ssml+xml\r\n` +
        `X-Timestamp:${ts}Z\r\n` +
        `Path:ssml\r\n\r\n` +
        ssml;
      ws.send(ssmlMsg);
    });

    ws.addEventListener("message", (event) => {
      if (typeof event.data === "string") {
        if (event.data.includes("Path:turn.end")) {
          const total = chunks.reduce((sum, c) => sum + c.byteLength, 0);
          if (total < 512) {
            finish(new Error("Empty audio payload"));
            return;
          }
          const merged = new Uint8Array(total);
          let offset = 0;
          for (const c of chunks) {
            merged.set(c, offset);
            offset += c.byteLength;
          }
          finish(null, merged);
        }
      } else if (event.data instanceof ArrayBuffer) {
        if (event.data.byteLength > 2) {
          const view = new DataView(event.data);
          const headerLen = view.getUint16(0, false);
          const audioOffset = 2 + headerLen;
          if (audioOffset < event.data.byteLength) {
            chunks.push(new Uint8Array(event.data, audioOffset));
          }
        }
      }
    });

    ws.addEventListener("error", () => {
      finish(new Error("WebSocket error communicating with Edge TTS"));
    });

    ws.addEventListener("close", () => {
      const total = chunks.reduce((sum, c) => sum + c.byteLength, 0);
      if (total > 512) {
        const merged = new Uint8Array(total);
        let offset = 0;
        for (const c of chunks) {
          merged.set(c, offset);
          offset += c.byteLength;
        }
        finish(null, merged);
      } else {
        finish(new Error("Edge TTS connection closed before audio completed"));
      }
    });
  });
}

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const text = String(body.text || "").trim().slice(0, 2500);
  if (!text) {
    return Response.json({ error: "Missing text" }, { status: 400 });
  }

  const { voice, rate, xmlLang } = resolveVoiceConfig(body);

  try {
    const audioBytes = await synthesizeEdgeAudio(text, voice, rate, xmlLang);
    return new Response(audioBytes, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "TTS synthesis failed" },
      { status: 502 }
    );
  }
};

export const config = {
  path: "/api/tts",
  method: ["POST"],
};

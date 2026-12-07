import "./tuya-light-card";

declare global {
  interface Window {
    customCards?: Array<{
      type: string;
      name: string;
      description: string;
      preview?: boolean;
      documentationURL?: string;
    }>;
  }
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "tuya-light-control-card")) {
  window.customCards.push({
    type: "tuya-light-control-card",
    name: "Tuya Light Control Card",
    description:
      "Smart-Life-artige Licht- und RGBIC-Streifensteuerung im Liquid-Glass-Stil (Segment-Pinsel, Farbkarte, Kombinationen, Dreamlight-Szenen & DIY-Editor).",
    preview: true,
  });
}

console.info(
  "%c TUYA-LIGHT-CONTROL-CARD %c v0.2.0 ",
  "color: #ffffff; background: #1e88ff; font-weight: 700; padding: 2px 6px; border-radius: 4px 0 0 4px;",
  "color: #1e88ff; background: #101624; font-weight: 700; padding: 2px 6px; border-radius: 0 4px 4px 0;"
);

"use client";

import { useEffect, useRef } from "react";
import { inquiryEmail, riskReportMailto } from "./site";

const embedUrl =
  "https://tally.so/embed/8NGRll?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1";
const widgetUrl = "https://tally.so/widgets/embed.js";

export function RiskReportForm() {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let active = true;
    const load = () => {
      if (!active) return;
      const tally = (window as Window & { Tally?: { loadEmbeds: () => void } }).Tally;
      if (tally) {
        tally.loadEmbeds();
      } else if (frame.current && !frame.current.getAttribute("src")) {
        frame.current.src = embedUrl;
      }
    };
    const fallback = () => {
      if (active && frame.current && !frame.current.getAttribute("src")) {
        frame.current.src = embedUrl;
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${widgetUrl}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", load);
    script.addEventListener("error", load);
    if (!existing) {
      script.src = widgetUrl;
      script.async = true;
      document.body.appendChild(script);
    }
    if ((window as Window & { Tally?: unknown }).Tally) load();
    const timer = window.setTimeout(fallback, 5000);

    return () => {
      active = false;
      window.clearTimeout(timer);
      script.removeEventListener("load", load);
      script.removeEventListener("error", load);
      if (!(window as Window & { Tally?: unknown }).Tally) script.remove();
    };
  }, []);

  return (
    <div className="risk-form">
      <iframe
        ref={frame}
        className="risk-form-embed"
        data-tally-src={embedUrl}
        loading="lazy"
        width="100%"
        height="1172"
        frameBorder={0}
        marginHeight={0}
        marginWidth={0}
        title="Free 5-script risk report"
      />
      <noscript>
        <iframe
          className="risk-form-embed"
          src={embedUrl}
          loading="lazy"
          width="100%"
          height="1172"
          title="Free 5-script risk report"
        />
      </noscript>
      <p className="risk-form-fallback">
        or email <a href={riskReportMailto}>{inquiryEmail}</a>
      </p>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DOMPurify from "isomorphic-dompurify";

interface SafeEmailRendererProps {
  htmlContent: string;
  className?: string;
}

/**
 * Safe email HTML renderer with multiple layers of protection:
 * 1. Backend sanitization (sanitize-html)
 * 2. Frontend sanitization (DOMPurify)
 * 3. Sandboxed iframe for isolation
 * 4. Image loading control
 * 5. Link rewriting for external navigation warning
 */
export default function SafeEmailRenderer({
  htmlContent,
  className = "",
}: SafeEmailRendererProps) {
  const [showImages, setShowImages] = useState(false);
  const [processedHtml, setProcessedHtml] = useState("");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Memoize the base sanitization to avoid re-running DOMPurify on every render
  const sanitizedBase = useMemo(() => {
    return DOMPurify.sanitize(htmlContent, {
      ALLOWED_TAGS: [
        "p", "br", "span", "div", "blockquote", "pre", "code",
        "ul", "ol", "li",
        "table", "thead", "tbody", "tr", "td", "th",
        "h1", "h2", "h3", "h4", "h5", "h6",
        "strong", "b", "em", "i", "u", "s", "strike", "del",
        "a", "img", "hr"
      ],
      ALLOWED_ATTR: [
        "href", "title", "rel", "target",
        "src", "alt", "width", "height",
        "style", "class",
        "colspan", "rowspan", "border", "cellpadding", "cellspacing"
      ],
      ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
      FORBID_TAGS: ["script", "iframe", "object", "embed", "form", "input", "button"],
      FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover"],
      ALLOW_DATA_ATTR: false,
      SAFE_FOR_TEMPLATES: true,
    });
  }, [htmlContent]);

  useEffect(() => {
    let sanitized = sanitizedBase;

    // Image blocking by default (anti-tracking)
    if (!showImages) {
      sanitized = sanitized.replace(
        /<img([^>]+)src=["']([^"']+)["']/gi,
        (_match: string, attrs: string, src: string) => {
          // Keep data: URIs (inline images), block external
          if (src.startsWith("data:")) {
            return _match;
          }
          return `<img${attrs}data-original-src="${src}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23eee' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999' font-size='12'%3EImage blocked%3C/text%3E%3C/svg%3E"`;
        }
      );
    }

    // Rewrite external links to go through warning page
    sanitized = sanitized.replace(
      /<a([^>]+)href=["']([^"']+)["']/gi,
      (_match: string, attrs: string, href: string) => {
        // Skip mailto and anchor links
        if (href.startsWith("mailto:") || href.startsWith("#")) {
          return `<a${attrs}href="${href}" rel="noopener noreferrer"`;
        }
        // External links go through warning page
        const encodedUrl = encodeURIComponent(href);
        return `<a${attrs}href="/link-warning?url=${encodedUrl}" target="_blank" rel="noopener noreferrer nofollow"`;
      }
    );

    setProcessedHtml(sanitized);
  }, [sanitizedBase, showImages]);

  useEffect(() => {
    // Inject sanitized HTML into sandboxed iframe
    if (iframeRef.current && processedHtml) {
      const iframe = iframeRef.current;
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      
      if (doc) {
        doc.open();
        doc.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              html, body {
                margin: 0;
                padding: 0;
                background: transparent !important;
                overflow: hidden;
              }
              body {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                font-size: 14px;
                line-height: 1.6;
                color: #e0e0e0 !important;
                word-wrap: break-word;
                color-scheme: dark;
              }
              .email-content {
                padding: 12px;
              }
              .email-content,
              table,
              tbody,
              thead,
              tfoot,
              tr,
              td,
              th,
              div,
              span,
              p,
              blockquote {
                background: transparent !important;
              }
              /* 强制所有文本为浅色 */
              * {
                color: #e0e0e0 !important;
              }
              /* 特殊元素保持可读性 */
              strong, b {
                color: #ffffff !important;
                font-weight: 600;
              }
              h1, h2, h3, h4, h5, h6 {
                color: #ffffff !important;
              }
              a {
                color: #60a5fa !important;
                text-decoration: none;
              }
              a:hover {
                color: #93c5fd !important;
                text-decoration: underline;
              }
              img {
                max-width: 100%;
                height: auto;
              }
              table {
                border-collapse: collapse;
                width: 100%;
              }
              td, th {
                border: 1px solid #374151 !important;
                padding: 8px;
                background-color: transparent !important;
              }
              th {
                background-color: #2d3748 !important;
                font-weight: 600;
              }
              pre {
                background: #2d3748 !important;
                color: #e0e0e0 !important;
                padding: 8px;
                border-radius: 4px;
                overflow-x: auto;
              }
              code {
                background: #2d3748 !important;
                color: #e0e0e0 !important;
                padding: 2px 4px;
                border-radius: 2px;
              }
              blockquote {
                border-left: 3px solid #4b5563;
                margin: 8px 0;
                padding-left: 12px;
                color: #9ca3af !important;
              }
              hr {
                border: none;
                border-top: 1px solid #374151;
              }
              select,
              input,
              textarea {
                background: #111827 !important;
                color: #e5e7eb !important;
                border: 1px solid #374151 !important;
                border-radius: 8px !important;
                padding: 6px 10px !important;
                font-size: 14px !important;
              }
              select:focus,
              input:focus,
              textarea:focus {
                outline: none !important;
                border-color: #60a5fa !important;
                box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.25) !important;
              }
              option {
                background: #0f172a !important;
                color: #e5e7eb !important;
              }
            </style>
          </head>
          <body>
            <div class="email-content">
              ${processedHtml}
            </div>
          </body>
          </html>
        `);
        doc.close();

        // Auto-resize iframe to content with rAF debounce
        let rafId: number | null = null;
        const resizeIframe = () => {
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            if (doc.body) {
              iframe.style.height = doc.body.scrollHeight + 20 + "px";
            }
          });
        };
        
        // Resize on load and when images load
        setTimeout(resizeIframe, 100);
        doc.querySelectorAll("img").forEach((img: HTMLImageElement) => {
          img.addEventListener("load", resizeIframe, { once: true });
        });
      }
    }
  }, [processedHtml]);

  const hasExternalImages = htmlContent.includes("<img") && 
    !htmlContent.match(/<img[^>]+src=["']data:/i);

  return (
    <div className={`safe-email-container ${className}`}>
      {hasExternalImages && !showImages && (
        <div className="image-warning">
          <p>
            🛡️ External images blocked to prevent tracking
          </p>
          <button
            onClick={() => setShowImages(true)}
            className="load-images-btn"
          >
            Load images
          </button>
        </div>
      )}
      
      <iframe
        ref={iframeRef}
        sandbox="allow-same-origin allow-popups"
        className="email-iframe"
        title="Email content"
        scrolling="no"
        style={{
          width: "100%",
          border: "none",
          minHeight: "200px",
          backgroundColor: "transparent",
          overflow: "hidden",
        }}
      />
      
      <style jsx>{`
        .safe-email-container {
          position: relative;
        }
        .image-warning {
          background: #fff3cd;
          border: 1px solid #ffc107;
          border-radius: 4px;
          padding: 12px;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .image-warning p {
          margin: 0;
          font-size: 13px;
          color: #856404;
        }
        .load-images-btn {
          background: #ffc107;
          border: none;
          border-radius: 4px;
          padding: 6px 12px;
          font-size: 13px;
          font-weight: 500;
          color: #000;
          cursor: pointer;
          white-space: nowrap;
        }
        .load-images-btn:hover {
          background: #e0a800;
        }
        .email-iframe {
          display: block;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}

import puppeteer, { type Browser } from "puppeteer";
import type { TemplateConfig } from "@school-result/types";
import { PDFGenerationError } from "../../errors";

/**
 * Puppeteer-based PDF renderer.
 * Manages a single browser instance for efficiency.
 */
export class PdfRenderer {
  private browser: Browser | null = null;

  async initialize(): Promise<void> {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-gpu",
        ],
      });
    }
  }

  async renderPdf(
    html: string,
    css: string,
    config?: Partial<TemplateConfig>
  ): Promise<Buffer> {
    await this.initialize();

    if (!this.browser) {
      throw new PDFGenerationError("Browser not initialized");
    }

    const page = await this.browser.newPage();

    try {
      const fullHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Times New Roman', serif; }
    ${css}
  </style>
</head>
<body>
  ${html}
</body>
</html>`;

      await page.setContent(fullHtml, { waitUntil: "networkidle0" });

      const pageSize = config?.pageSize || "A4";
      const pdf = await page.pdf({
        format: pageSize,
        printBackground: true,
        margin: {
          top: "12mm",
          bottom: "12mm",
          left: "10mm",
          right: "10mm",
        },
      });

      return Buffer.from(pdf);
    } catch (err) {
      throw new PDFGenerationError(
        `PDF rendering failed: ${(err as Error).message}`
      );
    } finally {
      await page.close();
    }
  }

  async shutdown(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

export const pdfRenderer = new PdfRenderer();

import { app } from "./app";
import { config } from "./config";
import { pdfRenderer } from "./modules/pdf/pdf.renderer";

async function bootstrap() {
  console.log(`
╔══════════════════════════════════════════╗
║   School Result System V1 — Backend      ║
║   Environment: ${config.NODE_ENV.padEnd(24)}║
╚══════════════════════════════════════════╝
  `);

  // Initialize PDF renderer
  console.log("🔧 Initializing PDF renderer...");
  await pdfRenderer.initialize();
  console.log("✅ PDF renderer ready");

  // Start server
  app.listen(config.PORT, () => {
    console.log(`🚀 Server running on http://localhost:${config.PORT}`);
    console.log(`📋 Health check: http://localhost:${config.PORT}/api/health`);
  });

  // Graceful shutdown
  const shutdown = async () => {
    console.log("\n🔄 Shutting down gracefully...");
    await pdfRenderer.shutdown();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

bootstrap().catch((err) => {
  console.error("❌ Failed to start server:", err);
  process.exit(1);
});

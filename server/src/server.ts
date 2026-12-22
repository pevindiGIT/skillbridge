import "dotenv/config";
import app from "./app.js";
import prisma from "./config/prisma.js";

const port = Number(process.env.PORT) || 5000;

async function main() {
  await prisma.$connect();
  const server = app.listen(port, () => console.log(`API listening on :${port}`));

  const shutdown = () => server.close(() => prisma.$disconnect().then(() => process.exit(0)));
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

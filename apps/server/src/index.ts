import "reflect-metadata";
import { env } from "@backendtest/env/server";
import { NestFactory } from "@nestjs/core";
import { initializeDatabase } from "@backendtest/db";

import { AppModule } from "./app.module";

async function bootstrap() {
  // Initialize database connection
  try {
    await initializeDatabase();
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }

  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: env.CORS_ORIGIN,
    methods: ["GET", "POST", "OPTIONS"],
  });

  await app.listen(3000);
  console.log("Server is running on http://localhost:3000");
}

bootstrap();

import "reflect-metadata";
import { env } from "@backendtest/env/server";
import { DataSource } from "typeorm";
import { User, Product, Transaction } from "./entities";

export const AppDataSource = new DataSource({
  type: "postgres",
  url: env.DATABASE_URL,
  synchronize: true,
  logging: false,
  entities: [User, Product, Transaction],
  migrations: ["src/migrations/**/*.ts"],
  subscribers: ["src/subscribers/**/*.ts"],
});

export const initializeDatabase = async () => {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }
  return AppDataSource;
};

export const db = AppDataSource;

// Export entities and types
export { User, Product, Transaction, ProductStatus, TransactionStatus, TransactionType } from "./entities";

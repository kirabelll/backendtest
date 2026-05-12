import { z } from "zod";
import { publicProcedure, router } from "../index";
import { db, User, Product, Transaction, ProductStatus, TransactionStatus } from "@backendtest/db";

// Input schemas
const createUserSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  address: z.string().optional(),
});

const createProductSchema = z.object({
  name: z.string(),
  price: z.number().positive(),
  description: z.string().optional(),
  category: z.string(),
  stock: z.number().int().min(0),
});

const adjustProductSchema = z.object({
  id: z.string(),
  price: z.number().positive().optional(),
  stock: z.number().int().min(0).optional(),
  name: z.string().optional(),
  description: z.string().optional(),
});

export const appRouter = router({
  healthCheck: publicProcedure.query(() => {
    return "OK";
  }),

  // POST /users - Create a new user
  createUser: publicProcedure
    .input(createUserSchema)
    .mutation(async ({ input }) => {
      const userRepository = db.getRepository(User);
      
      const user = userRepository.create({
        name: input.name,
        email: input.email,
        address: input.address,
      });
      
      const savedUser = await userRepository.save(user);
      return savedUser;
    }),

  // POST /products - Create a new product
  createProduct: publicProcedure
    .input(createProductSchema)
    .mutation(async ({ input }) => {
      const productRepository = db.getRepository(Product);
      
      const product = productRepository.create({
        name: input.name,
        price: input.price,
        description: input.description,
        category: input.category,
        stock: input.stock,
        status: input.stock > 0 ? ProductStatus.ACTIVE : ProductStatus.OUT_OF_STOCK,
      });
      
      const savedProduct = await productRepository.save(product);
      return savedProduct;
    }),

  // PUT /products/adjust - Adjust product details
  adjustProduct: publicProcedure
    .input(adjustProductSchema)
    .mutation(async ({ input }) => {
      const productRepository = db.getRepository(Product);
      const { id, ...updates } = input;
      
      const product = await productRepository.findOne({ where: { id } });
      if (!product) {
        throw new Error("Product not found");
      }
      
      // Update fields if provided
      if (updates.name !== undefined) product.name = updates.name;
      if (updates.price !== undefined) product.price = updates.price;
      if (updates.description !== undefined) product.description = updates.description;
      if (updates.stock !== undefined) {
        product.stock = updates.stock;
        // Auto-update status based on stock
        product.status = updates.stock > 0 ? ProductStatus.ACTIVE : ProductStatus.OUT_OF_STOCK;
      }
      
      const updatedProduct = await productRepository.save(product);
      return updatedProduct;
    }),

  // GET /status/:productId - Get product status
  getProductStatus: publicProcedure
    .input(z.object({ productId: z.string() }))
    .query(async ({ input }) => {
      const productRepository = db.getRepository(Product);
      
      const product = await productRepository.findOne({ 
        where: { id: input.productId } 
      });
      
      if (!product) {
        throw new Error("Product not found");
      }
      
      return {
        productId: product.id,
        name: product.name,
        status: product.status,
        stock: product.stock,
        price: product.price,
        lastUpdated: product.updatedAt,
      };
    }),

  // GET /transactions - Get all transactions
  getTransactions: publicProcedure
    .input(z.object({
      limit: z.number().int().min(1).max(100).default(10),
      offset: z.number().int().min(0).default(0),
      status: z.nativeEnum(TransactionStatus).optional(),
      userId: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const transactionRepository = db.getRepository(Transaction);
      const { limit = 10, offset = 0, status, userId } = input || {};
      
      const queryBuilder = transactionRepository
        .createQueryBuilder("transaction")
        .leftJoinAndSelect("transaction.user", "user")
        .leftJoinAndSelect("transaction.product", "product")
        .orderBy("transaction.createdAt", "DESC")
        .skip(offset)
        .take(limit);
      
      if (status) {
        queryBuilder.andWhere("transaction.status = :status", { status });
      }
      
      if (userId) {
        queryBuilder.andWhere("transaction.userId = :userId", { userId });
      }
      
      const [transactions, total] = await queryBuilder.getManyAndCount();
      
      return {
        transactions,
        total,
        limit,
        offset,
      };
    }),

  // Bonus: Create a transaction (purchase)
  createTransaction: publicProcedure
    .input(z.object({
      userId: z.string(),
      productId: z.string(),
      quantity: z.number().int().min(1).default(1),
    }))
    .mutation(async ({ input }) => {
      const transactionRepository = db.getRepository(Transaction);
      const productRepository = db.getRepository(Product);
      const userRepository = db.getRepository(User);
      
      // Verify user exists
      const user = await userRepository.findOne({ where: { id: input.userId } });
      if (!user) {
        throw new Error("User not found");
      }
      
      // Verify product exists and has enough stock
      const product = await productRepository.findOne({ where: { id: input.productId } });
      if (!product) {
        throw new Error("Product not found");
      }
      
      if (product.stock < input.quantity) {
        throw new Error("Insufficient stock");
      }
      
      // Calculate total amount
      const amount = product.price * input.quantity;
      
      // Create transaction
      const transaction = transactionRepository.create({
        userId: input.userId,
        productId: input.productId,
        quantity: input.quantity,
        amount,
        status: TransactionStatus.COMPLETED,
      });
      
      // Update product stock
      product.stock -= input.quantity;
      if (product.stock === 0) {
        product.status = ProductStatus.OUT_OF_STOCK;
      }
      
      // Save both transaction and updated product
      await productRepository.save(product);
      const savedTransaction = await transactionRepository.save(transaction);
      
      // Return transaction with relations
      return await transactionRepository.findOne({
        where: { id: savedTransaction.id },
        relations: ["user", "product"],
      });
    }),
});

export type AppRouter = typeof appRouter;

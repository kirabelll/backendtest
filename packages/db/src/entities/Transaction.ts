import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";

export enum TransactionStatus {
  PENDING = "pending",
  COMPLETED = "completed",
  FAILED = "failed",
  CANCELLED = "cancelled",
  REFUNDED = "refunded"
}

export enum TransactionType {
  PURCHASE = "purchase",
  REFUND = "refund",
  ADJUSTMENT = "adjustment"
}

@Entity("transactions")
export class Transaction {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  amount: number;

  @Column({ type: "int", default: 1 })
  quantity: number;

  @Column({
    type: "enum",
    enum: TransactionStatus,
    default: TransactionStatus.PENDING
  })
  status: TransactionStatus;

  @Column({
    type: "enum",
    enum: TransactionType,
    default: TransactionType.PURCHASE
  })
  type: TransactionType;

  @Column({ type: "text", nullable: true })
  notes?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations using string references to avoid circular imports
  @ManyToOne("User", "transactions", { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  user: any;

  @Column({ type: "uuid" })
  userId: string;

  @ManyToOne("Product", "transactions", { onDelete: "CASCADE" })
  @JoinColumn({ name: "productId" })
  product: any;

  @Column({ type: "uuid" })
  productId: string;
}
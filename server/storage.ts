import { 
  users, cards, transactions, payments, statements, notifications,
  type User, type InsertUser,
  type Card, type InsertCard,
  type Transaction, type InsertTransaction,
  type Payment, type InsertPayment,
  type Statement, type InsertStatement,
  type Notification, type InsertNotification
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getCards(userId?: string): Promise<Card[]>;
  getCard(id: string): Promise<Card | undefined>;
  createCard(card: InsertCard): Promise<Card>;
  updateCard(id: string, updates: Partial<Card>): Promise<Card | undefined>;
  deleteCard(id: string): Promise<boolean>;
  
  getTransactions(cardId?: string): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  
  getPayments(cardId?: string): Promise<Payment[]>;
  getPayment(id: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  
  getStatements(cardId?: string): Promise<Statement[]>;
  getStatement(id: string): Promise<Statement | undefined>;
  createStatement(statement: InsertStatement): Promise<Statement>;
  
  getNotifications(userId?: string): Promise<Notification[]>;
  getNotification(id: string): Promise<Notification | undefined>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  updateNotification(id: string, updates: Partial<Notification>): Promise<Notification | undefined>;
  
  seedDatabase(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getCards(userId?: string): Promise<Card[]> {
    if (userId) {
      return db.select().from(cards).where(eq(cards.userId, userId));
    }
    return db.select().from(cards);
  }

  async getCard(id: string): Promise<Card | undefined> {
    const [card] = await db.select().from(cards).where(eq(cards.id, id));
    return card || undefined;
  }

  async createCard(insertCard: InsertCard): Promise<Card> {
    const [card] = await db.insert(cards).values(insertCard).returning();
    return card;
  }

  async updateCard(id: string, updates: Partial<Card>): Promise<Card | undefined> {
    const [card] = await db.update(cards).set(updates).where(eq(cards.id, id)).returning();
    return card || undefined;
  }

  async deleteCard(id: string): Promise<boolean> {
    const result = await db.delete(cards).where(eq(cards.id, id)).returning();
    return result.length > 0;
  }

  async getTransactions(cardId?: string): Promise<Transaction[]> {
    if (cardId) {
      return db.select().from(transactions).where(eq(transactions.cardId, cardId)).orderBy(desc(transactions.date));
    }
    return db.select().from(transactions).orderBy(desc(transactions.date));
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction || undefined;
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(insertTransaction).returning();
    return transaction;
  }

  async getPayments(cardId?: string): Promise<Payment[]> {
    if (cardId) {
      return db.select().from(payments).where(eq(payments.cardId, cardId)).orderBy(desc(payments.date));
    }
    return db.select().from(payments).orderBy(desc(payments.date));
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.id, id));
    return payment || undefined;
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const [payment] = await db.insert(payments).values(insertPayment).returning();
    
    const card = await this.getCard(insertPayment.cardId);
    if (card) {
      const newBalance = Math.max(0, card.currentBalance - insertPayment.amount);
      const newAvailable = card.creditLimit - newBalance;
      await this.updateCard(card.id, {
        currentBalance: newBalance,
        availableCredit: newAvailable,
      });
    }
    
    return payment;
  }

  async getStatements(cardId?: string): Promise<Statement[]> {
    if (cardId) {
      return db.select().from(statements).where(eq(statements.cardId, cardId)).orderBy(desc(statements.endDate));
    }
    return db.select().from(statements).orderBy(desc(statements.endDate));
  }

  async getStatement(id: string): Promise<Statement | undefined> {
    const [statement] = await db.select().from(statements).where(eq(statements.id, id));
    return statement || undefined;
  }

  async createStatement(insertStatement: InsertStatement): Promise<Statement> {
    const [statement] = await db.insert(statements).values(insertStatement).returning();
    return statement;
  }

  async getNotifications(userId?: string): Promise<Notification[]> {
    if (userId) {
      return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.date));
    }
    return db.select().from(notifications).orderBy(desc(notifications.date));
  }

  async getNotification(id: string): Promise<Notification | undefined> {
    const [notification] = await db.select().from(notifications).where(eq(notifications.id, id));
    return notification || undefined;
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(insertNotification).returning();
    return notification;
  }

  async updateNotification(id: string, updates: Partial<Notification>): Promise<Notification | undefined> {
    const [notification] = await db.update(notifications).set(updates).where(eq(notifications.id, id)).returning();
    return notification || undefined;
  }

  async seedDatabase(): Promise<void> {
    const existingCards = await db.select().from(cards).limit(1);
    if (existingCards.length > 0) {
      return;
    }

    const userId = "user-1";
    await db.insert(users).values({
      id: userId,
      username: "johndoe",
      password: "hashed_password",
      fullName: "John Doe",
      email: "john.doe@email.com",
      phone: "+1 (555) 123-4567",
    }).onConflictDoNothing();

    await db.insert(cards).values([
      {
        id: "card-1",
        userId,
        cardNumber: "4532123456781234",
        cardholderName: "JOHN DOE",
        expiryDate: "12/27",
        cvv: "123",
        cardType: "Platinum",
        creditLimit: 15000,
        currentBalance: 3247.89,
        availableCredit: 11752.11,
        minimumPayment: 125.00,
        paymentDueDate: "2024-12-25",
        isActive: true,
        rewardsPoints: 24750,
      },
      {
        id: "card-2",
        userId,
        cardNumber: "5425987654321098",
        cardholderName: "JOHN DOE",
        expiryDate: "08/26",
        cvv: "456",
        cardType: "Gold",
        creditLimit: 8000,
        currentBalance: 1523.45,
        availableCredit: 6476.55,
        minimumPayment: 75.00,
        paymentDueDate: "2024-12-20",
        isActive: true,
        rewardsPoints: 12340,
      }
    ]).onConflictDoNothing();

    await db.insert(transactions).values([
      { cardId: "card-1", date: "2024-12-07", description: "Online Purchase", merchant: "Amazon", category: "Shopping", amount: 89.99, status: "Completed", isCredit: false },
      { cardId: "card-1", date: "2024-12-06", description: "Restaurant", merchant: "Olive Garden", category: "Food & Dining", amount: 67.50, status: "Completed", isCredit: false },
      { cardId: "card-1", date: "2024-12-05", description: "Gas Station", merchant: "Shell", category: "Transportation", amount: 45.20, status: "Completed", isCredit: false },
      { cardId: "card-1", date: "2024-12-04", description: "Streaming Service", merchant: "Netflix", category: "Entertainment", amount: 15.99, status: "Completed", isCredit: false },
      { cardId: "card-1", date: "2024-12-03", description: "Grocery Store", merchant: "Whole Foods", category: "Food & Dining", amount: 156.78, status: "Completed", isCredit: false },
      { cardId: "card-1", date: "2024-12-02", description: "Payment Received", merchant: "Payment - Thank You", category: "Payment", amount: 500.00, status: "Completed", isCredit: true },
      { cardId: "card-1", date: "2024-12-01", description: "Electric Bill", merchant: "City Electric", category: "Home & Utilities", amount: 124.50, status: "Completed", isCredit: false },
      { cardId: "card-1", date: "2024-11-30", description: "Flight Booking", merchant: "Delta Airlines", category: "Travel", amount: 425.00, status: "Completed", isCredit: false },
      { cardId: "card-1", date: "2024-11-29", description: "Coffee Shop", merchant: "Starbucks", category: "Food & Dining", amount: 12.45, status: "Completed", isCredit: false },
      { cardId: "card-1", date: "2024-11-28", description: "Electronics", merchant: "Best Buy", category: "Shopping", amount: 299.99, status: "Completed", isCredit: false },
      { cardId: "card-1", date: "2024-11-27", description: "Pharmacy", merchant: "CVS Pharmacy", category: "Healthcare", amount: 34.56, status: "Completed", isCredit: false },
      { cardId: "card-1", date: "2024-11-26", description: "Gym Membership", merchant: "Planet Fitness", category: "Entertainment", amount: 24.99, status: "Completed", isCredit: false },
      { cardId: "card-2", date: "2024-12-06", description: "Online Order", merchant: "Target", category: "Shopping", amount: 78.45, status: "Completed", isCredit: false },
      { cardId: "card-2", date: "2024-12-04", description: "Ride Share", merchant: "Uber", category: "Transportation", amount: 23.50, status: "Completed", isCredit: false },
      { cardId: "card-2", date: "2024-12-02", description: "Subscription", merchant: "Spotify", category: "Entertainment", amount: 10.99, status: "Completed", isCredit: false },
    ]);

    await db.insert(payments).values([
      {
        id: "payment-1",
        cardId: "card-1",
        amount: 500.00,
        date: "2024-12-02",
        status: "Completed",
        paymentMethod: "Bank Account",
        confirmationNumber: "PAY-20241202-001",
      },
      {
        id: "payment-2",
        cardId: "card-1",
        amount: 250.00,
        date: "2024-11-15",
        status: "Completed",
        paymentMethod: "Bank Account",
        confirmationNumber: "PAY-20241115-001",
      },
      {
        id: "payment-3",
        cardId: "card-2",
        amount: 150.00,
        date: "2024-11-20",
        status: "Completed",
        paymentMethod: "Debit Card",
        confirmationNumber: "PAY-20241120-001",
      }
    ]).onConflictDoNothing();

    await db.insert(statements).values([
      {
        id: "statement-1",
        cardId: "card-1",
        statementPeriod: "November 2024",
        startDate: "2024-11-01",
        endDate: "2024-11-30",
        totalSpent: 1245.67,
        totalPayments: 500.00,
        openingBalance: 2502.22,
        closingBalance: 3247.89,
        minimumDue: 125.00,
        dueDate: "2024-12-25",
      },
      {
        id: "statement-2",
        cardId: "card-1",
        statementPeriod: "October 2024",
        startDate: "2024-10-01",
        endDate: "2024-10-31",
        totalSpent: 987.45,
        totalPayments: 750.00,
        openingBalance: 2264.77,
        closingBalance: 2502.22,
        minimumDue: 100.00,
        dueDate: "2024-11-25",
      },
      {
        id: "statement-3",
        cardId: "card-2",
        statementPeriod: "November 2024",
        startDate: "2024-11-01",
        endDate: "2024-11-30",
        totalSpent: 523.45,
        totalPayments: 400.00,
        openingBalance: 1400.00,
        closingBalance: 1523.45,
        minimumDue: 75.00,
        dueDate: "2024-12-20",
      }
    ]).onConflictDoNothing();

    await db.insert(notifications).values([
      { userId, type: "payment", title: "Payment Due Soon", message: "Your payment of $125.00 is due on December 25th.", date: "2024-12-08", isRead: false, priority: "high" },
      { userId, type: "alert", title: "Large Purchase Detected", message: "A purchase of $425.00 was made at Delta Airlines.", date: "2024-11-30", isRead: false, priority: "medium" },
      { userId, type: "success", title: "Payment Confirmed", message: "Your payment of $500.00 has been successfully processed.", date: "2024-12-02", isRead: true, priority: "low" },
      { userId, type: "info", title: "Statement Available", message: "Your November 2024 statement is now available.", date: "2024-12-01", isRead: true, priority: "low" },
      { userId, type: "alert", title: "Reward Points Expiring", message: "2,500 reward points will expire on January 1st.", date: "2024-12-05", isRead: false, priority: "medium" },
    ]);
  }
}

export const storage = new DatabaseStorage();

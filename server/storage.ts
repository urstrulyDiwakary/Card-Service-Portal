import { 
  type User, type InsertUser,
  type Card, type InsertCard,
  type Transaction, type InsertTransaction,
  type Payment, type InsertPayment,
  type Statement, type InsertStatement,
  type Notification, type InsertNotification
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getCards(userId?: string): Promise<Card[]>;
  getCard(id: string): Promise<Card | undefined>;
  createCard(card: InsertCard): Promise<Card>;
  updateCard(id: string, updates: Partial<Card>): Promise<Card | undefined>;
  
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private cards: Map<string, Card>;
  private transactions: Map<string, Transaction>;
  private payments: Map<string, Payment>;
  private statements: Map<string, Statement>;
  private notifications: Map<string, Notification>;

  constructor() {
    this.users = new Map();
    this.cards = new Map();
    this.transactions = new Map();
    this.payments = new Map();
    this.statements = new Map();
    this.notifications = new Map();
    
    this.seedData();
  }

  private seedData() {
    const userId = "user-1";
    const user: User = {
      id: userId,
      username: "johndoe",
      password: "hashed_password",
      fullName: "John Doe",
      email: "john.doe@email.com",
      phone: "+1 (555) 123-4567",
    };
    this.users.set(userId, user);

    const card1: Card = {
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
    };

    const card2: Card = {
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
    };

    this.cards.set(card1.id, card1);
    this.cards.set(card2.id, card2);

    const transactionData: InsertTransaction[] = [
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
    ];

    transactionData.forEach((tx) => {
      const id = randomUUID();
      this.transactions.set(id, { ...tx, id });
    });

    const payment1: Payment = {
      id: "payment-1",
      cardId: "card-1",
      amount: 500.00,
      date: "2024-12-02",
      status: "Completed",
      paymentMethod: "Bank Account",
      confirmationNumber: "PAY-20241202-001",
    };

    const payment2: Payment = {
      id: "payment-2",
      cardId: "card-1",
      amount: 250.00,
      date: "2024-11-15",
      status: "Completed",
      paymentMethod: "Bank Account",
      confirmationNumber: "PAY-20241115-001",
    };

    const payment3: Payment = {
      id: "payment-3",
      cardId: "card-2",
      amount: 150.00,
      date: "2024-11-20",
      status: "Completed",
      paymentMethod: "Debit Card",
      confirmationNumber: "PAY-20241120-001",
    };

    this.payments.set(payment1.id, payment1);
    this.payments.set(payment2.id, payment2);
    this.payments.set(payment3.id, payment3);

    const statement1: Statement = {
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
    };

    const statement2: Statement = {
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
    };

    const statement3: Statement = {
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
    };

    this.statements.set(statement1.id, statement1);
    this.statements.set(statement2.id, statement2);
    this.statements.set(statement3.id, statement3);

    const notificationData: InsertNotification[] = [
      { userId, type: "payment", title: "Payment Due Soon", message: "Your payment of $125.00 is due on December 25th.", date: "2024-12-08", isRead: false, priority: "high" },
      { userId, type: "alert", title: "Large Purchase Detected", message: "A purchase of $425.00 was made at Delta Airlines.", date: "2024-11-30", isRead: false, priority: "medium" },
      { userId, type: "success", title: "Payment Confirmed", message: "Your payment of $500.00 has been successfully processed.", date: "2024-12-02", isRead: true, priority: "low" },
      { userId, type: "info", title: "Statement Available", message: "Your November 2024 statement is now available.", date: "2024-12-01", isRead: true, priority: "low" },
      { userId, type: "alert", title: "Reward Points Expiring", message: "2,500 reward points will expire on January 1st.", date: "2024-12-05", isRead: false, priority: "medium" },
    ];

    notificationData.forEach((notif) => {
      const id = randomUUID();
      this.notifications.set(id, { ...notif, id });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getCards(userId?: string): Promise<Card[]> {
    const cards = Array.from(this.cards.values());
    if (userId) {
      return cards.filter((card) => card.userId === userId);
    }
    return cards;
  }

  async getCard(id: string): Promise<Card | undefined> {
    return this.cards.get(id);
  }

  async createCard(insertCard: InsertCard): Promise<Card> {
    const id = randomUUID();
    const card: Card = { ...insertCard, id };
    this.cards.set(id, card);
    return card;
  }

  async updateCard(id: string, updates: Partial<Card>): Promise<Card | undefined> {
    const card = this.cards.get(id);
    if (!card) return undefined;
    const updatedCard = { ...card, ...updates };
    this.cards.set(id, updatedCard);
    return updatedCard;
  }

  async getTransactions(cardId?: string): Promise<Transaction[]> {
    const transactions = Array.from(this.transactions.values());
    if (cardId) {
      return transactions.filter((tx) => tx.cardId === cardId);
    }
    return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = { ...insertTransaction, id };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async getPayments(cardId?: string): Promise<Payment[]> {
    const payments = Array.from(this.payments.values());
    if (cardId) {
      return payments.filter((payment) => payment.cardId === cardId);
    }
    return payments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = { ...insertPayment, id };
    this.payments.set(id, payment);
    
    const card = this.cards.get(insertPayment.cardId);
    if (card) {
      const newBalance = Math.max(0, card.currentBalance - insertPayment.amount);
      const newAvailable = card.creditLimit - newBalance;
      this.cards.set(card.id, {
        ...card,
        currentBalance: newBalance,
        availableCredit: newAvailable,
      });
    }
    
    return payment;
  }

  async getStatements(cardId?: string): Promise<Statement[]> {
    const statements = Array.from(this.statements.values());
    if (cardId) {
      return statements.filter((statement) => statement.cardId === cardId);
    }
    return statements.sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime());
  }

  async getStatement(id: string): Promise<Statement | undefined> {
    return this.statements.get(id);
  }

  async createStatement(insertStatement: InsertStatement): Promise<Statement> {
    const id = randomUUID();
    const statement: Statement = { ...insertStatement, id };
    this.statements.set(id, statement);
    return statement;
  }

  async getNotifications(userId?: string): Promise<Notification[]> {
    const notifications = Array.from(this.notifications.values());
    if (userId) {
      return notifications.filter((notif) => notif.userId === userId);
    }
    return notifications.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getNotification(id: string): Promise<Notification | undefined> {
    return this.notifications.get(id);
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = { ...insertNotification, id };
    this.notifications.set(id, notification);
    return notification;
  }

  async updateNotification(id: string, updates: Partial<Notification>): Promise<Notification | undefined> {
    const notification = this.notifications.get(id);
    if (!notification) return undefined;
    const updatedNotification = { ...notification, ...updates };
    this.notifications.set(id, updatedNotification);
    return updatedNotification;
  }
}

export const storage = new MemStorage();

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  CreditCard, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Gift,
  AlertCircle
} from "lucide-react";
import { Link } from "wouter";
import type { Card as CardType, Transaction } from "@shared/schema";
import { CreditCardVisual } from "@/components/credit-card-visual";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function getDaysUntilDue(dueDate: string) {
  const today = new Date();
  const due = new Date(dueDate);
  const diffTime = due.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue,
  description 
}: { 
  title: string; 
  value: string; 
  icon: React.ComponentType<{ className?: string }>; 
  trend?: "up" | "down";
  trendValue?: string;
  description?: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-semibold font-mono mt-1" data-testid={`stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>
              {value}
            </p>
            {(trend || description) && (
              <div className="flex items-center gap-1 mt-2">
                {trend && (
                  <>
                    {trend === "up" ? (
                      <ArrowUpRight className="w-3 h-3 text-chart-2" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3 text-destructive" />
                    )}
                    <span className={`text-xs ${trend === "up" ? "text-chart-2" : "text-destructive"}`}>
                      {trendValue}
                    </span>
                  </>
                )}
                {description && (
                  <span className="text-xs text-muted-foreground">{description}</span>
                )}
              </div>
            )}
          </div>
          <div className="p-3 rounded-lg bg-muted">
            <Icon className="w-5 h-5 text-muted-foreground" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TransactionItem({ transaction }: { transaction: Transaction }) {
  return (
    <div 
      className="flex items-center justify-between py-3 border-b last:border-0"
      data-testid={`transaction-item-${transaction.id}`}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${transaction.isCredit ? "bg-chart-2/10" : "bg-muted"}`}>
          {transaction.isCredit ? (
            <ArrowDownRight className="w-4 h-4 text-chart-2" />
          ) : (
            <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
        <div>
          <p className="text-sm font-medium">{transaction.merchant}</p>
          <p className="text-xs text-muted-foreground">{transaction.category}</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-mono font-medium ${transaction.isCredit ? "text-chart-2" : ""}`}>
          {transaction.isCredit ? "+" : "-"}{formatCurrency(Math.abs(transaction.amount))}
        </p>
        <p className="text-xs text-muted-foreground">{formatDate(transaction.date)}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: cards = [], isLoading: cardsLoading } = useQuery<CardType[]>({
    queryKey: ["/api/cards"],
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const primaryCard = cards[0];
  const recentTransactions = transactions.slice(0, 5);
  
  const totalSpentThisMonth = transactions
    .filter((t) => !t.isCredit && new Date(t.date).getMonth() === new Date().getMonth())
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const transactionsThisWeek = transactions.filter((t) => {
    const txDate = new Date(t.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return txDate >= weekAgo;
  }).length;

  const totalRewardsPoints = cards.reduce((sum, c) => sum + c.rewardsPoints, 0);

  const creditUtilization = primaryCard 
    ? Math.round((primaryCard.currentBalance / primaryCard.creditLimit) * 100)
    : 0;

  const daysUntilDue = primaryCard ? getDaysUntilDue(primaryCard.paymentDueDate) : 0;

  if (cardsLoading || transactionsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back! Here's your financial overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Spent This Month"
          value={formatCurrency(totalSpentThisMonth)}
          icon={DollarSign}
          trend="up"
          trendValue="12% from last month"
        />
        <StatCard
          title="Transactions This Week"
          value={transactionsThisWeek.toString()}
          icon={TrendingUp}
          description="activity this week"
        />
        <StatCard
          title="Rewards Points"
          value={totalRewardsPoints.toLocaleString()}
          icon={Gift}
          trend="up"
          trendValue="+250 this month"
        />
        <StatCard
          title="Credit Utilization"
          value={`${creditUtilization}%`}
          icon={CreditCard}
          description={creditUtilization > 30 ? "Consider paying down" : "Healthy range"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {primaryCard && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                <div>
                  <CardTitle className="text-lg">Account Overview</CardTitle>
                  <CardDescription>Your primary card summary</CardDescription>
                </div>
                <Link href="/cards">
                  <Button variant="ghost" size="sm" data-testid="button-view-all-cards">
                    View All Cards
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="flex-shrink-0">
                    <CreditCardVisual card={primaryCard} size="medium" />
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Current Balance</p>
                        <p className="text-2xl font-semibold font-mono" data-testid="text-current-balance">
                          {formatCurrency(primaryCard.currentBalance)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Available Credit</p>
                        <p className="text-2xl font-semibold font-mono text-chart-2" data-testid="text-available-credit">
                          {formatCurrency(primaryCard.availableCredit)}
                        </p>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-muted-foreground">Credit Limit Usage</p>
                        <p className="text-sm font-medium">{creditUtilization}%</p>
                      </div>
                      <Progress value={creditUtilization} className="h-2" />
                    </div>
                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">
                          Payment due in{" "}
                          <span className={daysUntilDue <= 7 ? "text-destructive font-medium" : "font-medium"}>
                            {daysUntilDue} days
                          </span>
                        </span>
                      </div>
                      {daysUntilDue <= 7 && (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Due Soon
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link href="/payments">
                    <Button data-testid="button-make-payment">Make a Payment</Button>
                  </Link>
                  <Link href="/statements">
                    <Button variant="outline" data-testid="button-view-statement">View Statement</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <div>
                <CardTitle className="text-lg">Recent Transactions</CardTitle>
                <CardDescription>Your latest account activity</CardDescription>
              </div>
              <Link href="/transactions">
                <Button variant="ghost" size="sm" data-testid="button-view-all-transactions">
                  View All
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentTransactions.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  <Receipt className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No recent transactions</p>
                </div>
              ) : (
                <div>
                  {recentTransactions.map((transaction) => (
                    <TransactionItem key={transaction.id} transaction={transaction} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Payment Due</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {primaryCard ? (
                <>
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Minimum Payment</p>
                    <p className="text-2xl font-semibold font-mono" data-testid="text-minimum-payment">
                      {formatCurrency(primaryCard.minimumPayment)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Due Date</span>
                    <span className="text-sm font-medium" data-testid="text-due-date">
                      {new Date(primaryCard.paymentDueDate).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Statement Balance</span>
                    <span className="text-sm font-mono font-medium">
                      {formatCurrency(primaryCard.currentBalance)}
                    </span>
                  </div>
                  <Link href="/payments" className="block">
                    <Button className="w-full" data-testid="button-pay-now">Pay Now</Button>
                  </Link>
                </>
              ) : (
                <p className="text-muted-foreground text-center py-4">No payment information available</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Rewards Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-gradient-to-br from-chart-4/10 to-chart-5/10">
                <div className="flex items-center gap-2 mb-2">
                  <Gift className="w-5 h-5 text-chart-4" />
                  <span className="text-sm font-medium">Available Points</span>
                </div>
                <p className="text-3xl font-bold font-mono" data-testid="text-reward-points">
                  {totalRewardsPoints.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Worth approximately {formatCurrency(totalRewardsPoints / 100)}
                </p>
              </div>
              <Button variant="outline" className="w-full" data-testid="button-redeem-rewards">
                Redeem Rewards
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/transactions" className="block">
                <Button variant="ghost" className="w-full justify-start gap-3" data-testid="button-quick-transactions">
                  <Receipt className="w-4 h-4" />
                  View Transactions
                </Button>
              </Link>
              <Link href="/analytics" className="block">
                <Button variant="ghost" className="w-full justify-start gap-3" data-testid="button-quick-analytics">
                  <TrendingUp className="w-4 h-4" />
                  Spending Analytics
                </Button>
              </Link>
              <Link href="/statements" className="block">
                <Button variant="ghost" className="w-full justify-start gap-3" data-testid="button-quick-statements">
                  <FileText className="w-4 h-4" />
                  Download Statement
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Receipt({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
      <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
      <path d="M12 17.5v-11" />
    </svg>
  );
}

function FileText({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}

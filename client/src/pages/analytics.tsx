import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { 
  TrendingUp, 
  TrendingDown, 
  PieChartIcon, 
  BarChart3,
  Calendar,
  DollarSign,
  ShoppingBag,
  Utensils,
  Car,
  Plane,
  Home,
  Heart,
  Gamepad2,
  Zap
} from "lucide-react";
import type { Transaction, SpendingByCategory, MonthlySpending } from "@shared/schema";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Shopping: ShoppingBag,
  "Food & Dining": Utensils,
  Transportation: Car,
  Travel: Plane,
  "Home & Utilities": Home,
  Healthcare: Heart,
  Entertainment: Gamepad2,
  default: Zap,
};

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-popover border border-popover-border rounded-lg p-3 shadow-lg">
        <p className="text-sm font-medium text-popover-foreground">{label}</p>
        <p className="text-sm text-muted-foreground mt-1">
          Spending: <span className="font-mono font-medium">{formatCurrency(payload[0].value)}</span>
        </p>
      </div>
    );
  }
  return null;
}

function CategoryBreakdown({ data }: { data: SpendingByCategory[] }) {
  return (
    <div className="space-y-4" data-testid="category-breakdown">
      {data.map((category, index) => {
        const Icon = categoryIcons[category.category] || categoryIcons.default;
        const categoryId = category.category.toLowerCase().replace(/\s+/g, "-");
        return (
          <div key={category.category} className="space-y-2" data-testid={`category-item-${categoryId}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <Icon className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium" data-testid={`text-category-name-${categoryId}`}>{category.category}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-mono" data-testid={`text-category-amount-${categoryId}`}>{formatCurrency(category.amount)}</span>
                <span className="text-xs text-muted-foreground w-12 text-right" data-testid={`text-category-percentage-${categoryId}`}>
                  {category.percentage.toFixed(1)}%
                </span>
              </div>
            </div>
            <Progress
              value={category.percentage}
              className="h-2"
              style={{
                ["--progress-background" as any]: COLORS[index % COLORS.length],
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

export default function Analytics() {
  const [timeRange, setTimeRange] = useState<string>("30");

  const { data: transactions = [], isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const { monthlySpending, categorySpending, totalSpent, averageTransaction, largestTransaction } = useMemo(() => {
    const now = new Date();
    const daysAgo = parseInt(timeRange);
    const cutoffDate = new Date(now.setDate(now.getDate() - daysAgo));

    const filteredTransactions = transactions.filter((t) => {
      const txDate = new Date(t.date);
      return txDate >= cutoffDate && !t.isCredit;
    });

    const monthlyMap = new Map<string, number>();
    const categoryMap = new Map<string, number>();

    filteredTransactions.forEach((tx) => {
      const month = new Date(tx.date).toLocaleDateString("en-US", { month: "short" });
      monthlyMap.set(month, (monthlyMap.get(month) || 0) + Math.abs(tx.amount));
      categoryMap.set(tx.category, (categoryMap.get(tx.category) || 0) + Math.abs(tx.amount));
    });

    const totalSpent = filteredTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    const averageTransaction = filteredTransactions.length > 0 ? totalSpent / filteredTransactions.length : 0;
    const largestTransaction = Math.max(...filteredTransactions.map((tx) => Math.abs(tx.amount)), 0);

    const monthlySpending: MonthlySpending[] = Array.from(monthlyMap.entries())
      .map(([month, amount]) => ({ month, amount }))
      .reverse();

    const categorySpending: SpendingByCategory[] = Array.from(categoryMap.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalSpent > 0 ? (amount / totalSpent) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    return { monthlySpending, categorySpending, totalSpent, averageTransaction, largestTransaction };
  }, [transactions, timeRange]);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-analytics-title">Spending Analytics</h1>
          <p className="text-muted-foreground mt-1">Understand your spending patterns and habits.</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40" data-testid="select-time-range">
            <Calendar className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 Days</SelectItem>
            <SelectItem value="30">Last 30 Days</SelectItem>
            <SelectItem value="90">Last 90 Days</SelectItem>
            <SelectItem value="365">Last Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-2xl font-semibold font-mono mt-1" data-testid="text-analytics-total">
                  {formatCurrency(totalSpent)}
                </p>
                <div className="flex items-center gap-1 mt-2">
                  <TrendingUp className="w-3 h-3 text-chart-2" />
                  <span className="text-xs text-chart-2">+8.2% from previous period</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <DollarSign className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Average Transaction</p>
                <p className="text-2xl font-semibold font-mono mt-1" data-testid="text-analytics-average">
                  {formatCurrency(averageTransaction)}
                </p>
                <div className="flex items-center gap-1 mt-2">
                  <TrendingDown className="w-3 h-3 text-destructive" />
                  <span className="text-xs text-destructive">-2.1% from previous period</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <BarChart3 className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Largest Transaction</p>
                <p className="text-2xl font-semibold font-mono mt-1" data-testid="text-analytics-largest">
                  {formatCurrency(largestTransaction)}
                </p>
                <p className="text-xs text-muted-foreground mt-2">Single purchase</p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Spending Trend
            </CardTitle>
            <CardDescription>Your spending over time</CardDescription>
          </CardHeader>
          <CardContent>
            {monthlySpending.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No spending data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlySpending}>
                  <defs>
                    <linearGradient id="colorSpending" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    className="text-muted-foreground"
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    tickFormatter={(value) => `$${value}`}
                    className="text-muted-foreground"
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="hsl(var(--chart-1))"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorSpending)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="w-5 h-5" />
              Category Breakdown
            </CardTitle>
            <CardDescription>Where your money goes</CardDescription>
          </CardHeader>
          <CardContent>
            {categorySpending.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No category data available
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-shrink-0">
                  <ResponsiveContainer width={200} height={200}>
                    <PieChart>
                      <Pie
                        data={categorySpending}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="amount"
                      >
                        {categorySpending.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{
                          backgroundColor: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--popover-border))",
                          borderRadius: "8px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1">
                  <CategoryBreakdown data={categorySpending.slice(0, 5)} />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Comparison</CardTitle>
          <CardDescription>Compare spending across categories</CardDescription>
        </CardHeader>
        <CardContent>
          {categorySpending.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              No comparison data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categorySpending.slice(0, 6)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `$${value}`}
                  className="text-muted-foreground"
                />
                <YAxis
                  dataKey="category"
                  type="category"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  width={100}
                  className="text-muted-foreground"
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--popover-border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                  {categorySpending.slice(0, 6).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

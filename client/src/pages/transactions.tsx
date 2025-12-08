import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Search, 
  Filter, 
  Download, 
  ArrowUpRight, 
  ArrowDownRight,
  X,
  Calendar,
  ShoppingBag,
  Utensils,
  Car,
  Plane,
  Home,
  Heart,
  Gamepad2,
  Zap
} from "lucide-react";
import type { Transaction } from "@shared/schema";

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
    year: "numeric",
  });
}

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

const categoryColors: Record<string, string> = {
  Shopping: "bg-chart-3/10 text-chart-3",
  "Food & Dining": "bg-chart-4/10 text-chart-4",
  Transportation: "bg-chart-1/10 text-chart-1",
  Travel: "bg-chart-5/10 text-chart-5",
  "Home & Utilities": "bg-chart-2/10 text-chart-2",
  Healthcare: "bg-destructive/10 text-destructive",
  Entertainment: "bg-chart-3/10 text-chart-3",
  default: "bg-muted text-muted-foreground",
};

function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case "completed":
      return <Badge variant="default" className="bg-chart-2/10 text-chart-2 border-0">Completed</Badge>;
    case "pending":
      return <Badge variant="secondary">Pending</Badge>;
    case "declined":
      return <Badge variant="destructive">Declined</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

function TransactionRow({ transaction }: { transaction: Transaction }) {
  const Icon = categoryIcons[transaction.category] || categoryIcons.default;
  const colorClass = categoryColors[transaction.category] || categoryColors.default;

  return (
    <TableRow data-testid={`transaction-row-${transaction.id}`}>
      <TableCell data-testid={`text-merchant-${transaction.id}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${colorClass}`}>
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <p className="font-medium">{transaction.merchant}</p>
            <p className="text-xs text-muted-foreground">{transaction.description}</p>
          </div>
        </div>
      </TableCell>
      <TableCell data-testid={`text-date-${transaction.id}`}>
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3 text-muted-foreground" />
          <span className="text-sm">{formatDate(transaction.date)}</span>
        </div>
      </TableCell>
      <TableCell data-testid={`badge-category-${transaction.id}`}>
        <Badge variant="outline" className="font-normal">
          {transaction.category}
        </Badge>
      </TableCell>
      <TableCell className="text-right" data-testid={`text-amount-${transaction.id}`}>
        <div className="flex items-center justify-end gap-1">
          {transaction.isCredit ? (
            <ArrowDownRight className="w-4 h-4 text-chart-2" />
          ) : (
            <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
          )}
          <span className={`font-mono font-medium ${transaction.isCredit ? "text-chart-2" : ""}`}>
            {transaction.isCredit ? "+" : "-"}{formatCurrency(Math.abs(transaction.amount))}
          </span>
        </div>
      </TableCell>
      <TableCell data-testid={`badge-status-${transaction.id}`}>
        {getStatusBadge(transaction.status)}
      </TableCell>
    </TableRow>
  );
}

export default function Transactions() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("all");

  const { data: transactions = [], isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(transactions.map((t) => t.category))];
    return uniqueCategories.sort();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesSearch =
        searchQuery === "" ||
        transaction.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transaction.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        categoryFilter === "all" || transaction.category === categoryFilter;

      const matchesStatus =
        statusFilter === "all" || transaction.status.toLowerCase() === statusFilter.toLowerCase();

      let matchesDate = true;
      if (dateRange !== "all") {
        const txDate = new Date(transaction.date);
        const now = new Date();
        if (dateRange === "7days") {
          const weekAgo = new Date(now.setDate(now.getDate() - 7));
          matchesDate = txDate >= weekAgo;
        } else if (dateRange === "30days") {
          const monthAgo = new Date(now.setDate(now.getDate() - 30));
          matchesDate = txDate >= monthAgo;
        } else if (dateRange === "90days") {
          const threeMonthsAgo = new Date(now.setDate(now.getDate() - 90));
          matchesDate = txDate >= threeMonthsAgo;
        }
      }

      return matchesSearch && matchesCategory && matchesStatus && matchesDate;
    });
  }, [transactions, searchQuery, categoryFilter, statusFilter, dateRange]);

  const hasActiveFilters = searchQuery || categoryFilter !== "all" || statusFilter !== "all" || dateRange !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setDateRange("all");
  };

  const totalSpent = filteredTransactions
    .filter((t) => !t.isCredit)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalCredits = filteredTransactions
    .filter((t) => t.isCredit)
    .reduce((sum, t) => sum + t.amount, 0);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-16" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-transactions-title">Transactions</h1>
          <p className="text-muted-foreground mt-1">View and manage your transaction history.</p>
        </div>
        <Button variant="outline" data-testid="button-export-transactions">
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Transactions</p>
            <p className="text-2xl font-semibold" data-testid="text-total-transactions">
              {filteredTransactions.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Spent</p>
            <p className="text-2xl font-semibold font-mono" data-testid="text-total-spent">
              {formatCurrency(totalSpent)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Credits</p>
            <p className="text-2xl font-semibold font-mono text-chart-2" data-testid="text-total-credits">
              {formatCurrency(totalCredits)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filters</span>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
                  <X className="w-3 h-3 mr-1" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-transactions"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger data-testid="select-status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger data-testid="select-date-range">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="7days">Last 7 Days</SelectItem>
                <SelectItem value="30days">Last 30 Days</SelectItem>
                <SelectItem value="90days">Last 90 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {filteredTransactions.length === 0 ? (
            <div className="p-12 text-center">
              <Search className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Transactions Found</h3>
              <p className="text-muted-foreground">
                {hasActiveFilters
                  ? "Try adjusting your filters to see more results."
                  : "You don't have any transactions yet."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Merchant</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((transaction) => (
                  <TransactionRow key={transaction.id} transaction={transaction} />
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

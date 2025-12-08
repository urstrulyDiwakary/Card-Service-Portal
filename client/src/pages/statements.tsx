import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  FileText, 
  Download, 
  Calendar, 
  DollarSign,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Eye
} from "lucide-react";
import type { Statement, Transaction } from "@shared/schema";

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

function StatementCard({ statement, transactions }: { statement: Statement; transactions: Transaction[] }) {
  const statementTransactions = transactions.filter((t) => {
    const txDate = new Date(t.date);
    const start = new Date(statement.startDate);
    const end = new Date(statement.endDate);
    return txDate >= start && txDate <= end;
  });

  const isPaid = statement.closingBalance === 0;

  return (
    <Card data-testid={`statement-card-${statement.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-muted">
              <FileText className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <CardTitle className="text-lg">{statement.statementPeriod}</CardTitle>
              <CardDescription>
                {formatDate(statement.startDate)} - {formatDate(statement.endDate)}
              </CardDescription>
            </div>
          </div>
          <Badge variant={isPaid ? "default" : "secondary"} className={isPaid ? "bg-chart-2/10 text-chart-2 border-0" : ""}>
            {isPaid ? "Paid" : "Payment Due"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-xs text-muted-foreground">Opening Balance</p>
            <p className="text-lg font-mono font-medium" data-testid={`text-opening-balance-${statement.id}`}>{formatCurrency(statement.openingBalance)}</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-xs text-muted-foreground">Total Spent</p>
            <p className="text-lg font-mono font-medium" data-testid={`text-total-spent-${statement.id}`}>{formatCurrency(statement.totalSpent)}</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-xs text-muted-foreground">Payments Made</p>
            <p className="text-lg font-mono font-medium text-chart-2" data-testid={`text-payments-made-${statement.id}`}>{formatCurrency(statement.totalPayments)}</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-xs text-muted-foreground">Closing Balance</p>
            <p className="text-lg font-mono font-medium" data-testid={`text-closing-balance-${statement.id}`}>{formatCurrency(statement.closingBalance)}</p>
          </div>
        </div>

        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="transactions" className="border-0">
            <AccordionTrigger className="py-3 hover:no-underline" data-testid={`button-view-transactions-${statement.id}`}>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                <span>View Transactions ({statementTransactions.length})</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              {statementTransactions.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No transactions in this period</p>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {statementTransactions.slice(0, 10).map((tx) => (
                        <TableRow key={tx.id} data-testid={`statement-tx-row-${tx.id}`}>
                          <TableCell className="text-sm" data-testid={`text-statement-tx-date-${tx.id}`}>{formatDate(tx.date)}</TableCell>
                          <TableCell data-testid={`text-statement-tx-merchant-${tx.id}`}>
                            <div>
                              <p className="text-sm font-medium">{tx.merchant}</p>
                              <p className="text-xs text-muted-foreground">{tx.category}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right" data-testid={`text-statement-tx-amount-${tx.id}`}>
                            <div className="flex items-center justify-end gap-1">
                              {tx.isCredit ? (
                                <ArrowDownRight className="w-3 h-3 text-chart-2" />
                              ) : (
                                <ArrowUpRight className="w-3 h-3 text-muted-foreground" />
                              )}
                              <span className={`font-mono text-sm ${tx.isCredit ? "text-chart-2" : ""}`}>
                                {tx.isCredit ? "+" : "-"}{formatCurrency(Math.abs(tx.amount))}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {statementTransactions.length > 10 && (
                    <div className="p-2 text-center border-t">
                      <Button variant="ghost" size="sm">
                        View all {statementTransactions.length} transactions
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>Due: {formatDate(statement.dueDate)}</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" data-testid={`button-download-${statement.id}`}>
              <Download className="w-4 h-4 mr-1" />
              Download PDF
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Statements() {
  const { data: statements = [], isLoading: statementsLoading } = useQuery<Statement[]>({
    queryKey: ["/api/statements"],
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const isLoading = statementsLoading || transactionsLoading;

  const totalOwed = statements.reduce((sum, s) => sum + s.closingBalance, 0);
  const paidStatements = statements.filter((s) => s.closingBalance === 0).length;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-statements-title">Statements</h1>
          <p className="text-muted-foreground mt-1">View and download your monthly statements.</p>
        </div>
        <Button variant="outline" data-testid="button-download-all">
          <Download className="w-4 h-4 mr-2" />
          Download All
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-muted">
              <FileText className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Statements</p>
              <p className="text-2xl font-semibold" data-testid="text-total-statements">{statements.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-chart-2/10">
              <CreditCard className="w-5 h-5 text-chart-2" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Statements Paid</p>
              <p className="text-2xl font-semibold text-chart-2" data-testid="text-paid-statements">{paidStatements}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-chart-4/10">
              <DollarSign className="w-5 h-5 text-chart-4" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Outstanding</p>
              <p className="text-2xl font-semibold font-mono" data-testid="text-total-outstanding">
                {formatCurrency(totalOwed)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {statements.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No Statements Yet</h3>
          <p className="text-muted-foreground">Your monthly statements will appear here.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {statements.map((statement) => (
            <StatementCard
              key={statement.id}
              statement={statement}
              transactions={transactions}
            />
          ))}
        </div>
      )}
    </div>
  );
}

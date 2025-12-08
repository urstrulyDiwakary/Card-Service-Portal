import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { 
  CreditCard, 
  DollarSign, 
  Calendar, 
  CheckCircle, 
  Building2,
  Clock,
  AlertCircle,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Card as CardType, Payment } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";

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

function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case "completed":
      return <Badge className="bg-chart-2/10 text-chart-2 border-0">Completed</Badge>;
    case "pending":
      return <Badge variant="secondary">Processing</Badge>;
    case "scheduled":
      return <Badge className="bg-chart-1/10 text-chart-1 border-0">Scheduled</Badge>;
    case "failed":
      return <Badge variant="destructive">Failed</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

const paymentFormSchema = z.object({
  cardId: z.string().min(1, "Please select a card"),
  paymentType: z.enum(["minimum", "statement", "custom"]),
  customAmount: z.string().optional(),
  paymentMethod: z.string().min(1, "Please select a payment method"),
}).refine((data) => {
  if (data.paymentType === "custom") {
    const amount = parseFloat(data.customAmount || "0");
    return !isNaN(amount) && amount > 0;
  }
  return true;
}, {
  message: "Please enter a valid amount greater than $0",
  path: ["customAmount"],
});

type PaymentFormValues = z.infer<typeof paymentFormSchema>;

export default function Payments() {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const { toast } = useToast();

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      cardId: "",
      paymentType: "statement",
      customAmount: "",
      paymentMethod: "bank",
    },
  });

  const { data: cards = [], isLoading: cardsLoading } = useQuery<CardType[]>({
    queryKey: ["/api/cards"],
  });

  const { data: payments = [], isLoading: paymentsLoading } = useQuery<Payment[]>({
    queryKey: ["/api/payments"],
  });

  const selectedCardId = form.watch("cardId");
  const paymentType = form.watch("paymentType");
  const customAmount = form.watch("customAmount");
  const selectedCardData = cards.find((c) => c.id === selectedCardId);

  const paymentMutation = useMutation({
    mutationFn: async (data: { cardId: string; amount: number; paymentMethod: string }) => {
      await apiRequest("POST", "/api/payments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cards"] });
      setPaymentSuccess(true);
      toast({
        title: "Payment Successful",
        description: `Your payment of ${formatCurrency(paymentAmount)} has been processed.`,
      });
    },
    onError: () => {
      toast({
        title: "Payment Failed",
        description: "There was an error processing your payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const calculatePaymentAmount = (): number => {
    if (!selectedCardData) return 0;
    switch (paymentType) {
      case "minimum":
        return selectedCardData.minimumPayment;
      case "statement":
        return selectedCardData.currentBalance;
      case "custom":
        return parseFloat(customAmount || "0") || 0;
      default:
        return 0;
    }
  };

  const onSubmit = (data: PaymentFormValues) => {
    const amount = calculatePaymentAmount();
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payment amount greater than $0.",
        variant: "destructive",
      });
      return;
    }
    if (selectedCardData && amount > selectedCardData.currentBalance) {
      toast({
        title: "Amount Exceeds Balance",
        description: "Payment amount cannot exceed your current balance.",
        variant: "destructive",
      });
      return;
    }
    setPaymentAmount(amount);
    setShowConfirmation(true);
  };

  const handleConfirmPayment = () => {
    const values = form.getValues();
    paymentMutation.mutate({
      cardId: values.cardId,
      amount: paymentAmount,
      paymentMethod: values.paymentMethod,
    });
  };

  const resetForm = () => {
    setShowConfirmation(false);
    setPaymentSuccess(false);
    setPaymentAmount(0);
    form.reset();
  };

  const isLoading = cardsLoading || paymentsLoading;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-64" />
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
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-payments-title">Payments</h1>
        <p className="text-muted-foreground mt-1">Make payments and view your payment history.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Make a Payment
            </CardTitle>
            <CardDescription>Pay your credit card balance</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="cardId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Card</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-payment-card">
                            <SelectValue placeholder="Choose a card" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {cards.map((card) => (
                            <SelectItem key={card.id} value={card.id} data-testid={`select-option-card-${card.id}`}>
                              {card.cardType} •••• {card.cardNumber.slice(-4)} - Balance: {formatCurrency(card.currentBalance)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {selectedCardData && (
                  <>
                    <div className="p-4 rounded-lg bg-muted space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Current Balance</span>
                        <span className="font-mono font-medium" data-testid="text-card-balance">
                          {formatCurrency(selectedCardData.currentBalance)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Minimum Payment</span>
                        <span className="font-mono font-medium" data-testid="text-minimum-payment">
                          {formatCurrency(selectedCardData.minimumPayment)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Due Date</span>
                        <span className="font-medium" data-testid="text-due-date">
                          {formatDate(selectedCardData.paymentDueDate)}
                        </span>
                      </div>
                    </div>

                    {selectedCardData.currentBalance === 0 ? (
                      <div className="p-4 rounded-lg bg-chart-2/10 border border-chart-2/20 flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-chart-2" />
                        <div>
                          <p className="font-medium text-chart-2">No Balance Due</p>
                          <p className="text-sm text-muted-foreground">Your card balance is fully paid.</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <FormField
                          control={form.control}
                          name="paymentType"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel>Payment Amount</FormLabel>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  value={field.value}
                                  className="space-y-2"
                                >
                                  <div className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer ${selectedCardData.minimumPayment > 0 ? 'hover-elevate' : 'opacity-50 cursor-not-allowed'}`}>
                                    <RadioGroupItem 
                                      value="minimum" 
                                      id="minimum" 
                                      data-testid="radio-minimum"
                                      disabled={selectedCardData.minimumPayment <= 0}
                                    />
                                    <label htmlFor="minimum" className="flex-1 cursor-pointer">
                                      <span className="font-medium">Minimum Payment</span>
                                      <span className="text-muted-foreground ml-2 font-mono">
                                        {formatCurrency(selectedCardData.minimumPayment)}
                                      </span>
                                    </label>
                                  </div>
                                  <div className="flex items-center space-x-3 p-3 rounded-lg border hover-elevate cursor-pointer">
                                    <RadioGroupItem value="statement" id="statement" data-testid="radio-statement" />
                                    <label htmlFor="statement" className="flex-1 cursor-pointer">
                                      <span className="font-medium">Statement Balance</span>
                                      <span className="text-muted-foreground ml-2 font-mono">
                                        {formatCurrency(selectedCardData.currentBalance)}
                                      </span>
                                    </label>
                                  </div>
                                  <div className="flex items-center space-x-3 p-3 rounded-lg border hover-elevate cursor-pointer">
                                    <RadioGroupItem value="custom" id="custom" data-testid="radio-custom" />
                                    <label htmlFor="custom" className="flex-1 cursor-pointer">
                                      <span className="font-medium">Custom Amount</span>
                                    </label>
                                  </div>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {paymentType === "custom" && (
                          <FormField
                            control={form.control}
                            name="customAmount"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Enter Amount</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                      type="number"
                                      placeholder="0.00"
                                      className="pl-9 font-mono"
                                      min="0.01"
                                      step="0.01"
                                      data-testid="input-custom-amount"
                                      {...field}
                                    />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}

                        <FormField
                          control={form.control}
                          name="paymentMethod"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Payment Method</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-payment-method">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="bank" data-testid="select-option-bank">
                                    <div className="flex items-center gap-2">
                                      <Building2 className="w-4 h-4" />
                                      <span>Bank Account (****1234)</span>
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="debit" data-testid="select-option-debit">
                                    <div className="flex items-center gap-2">
                                      <CreditCard className="w-4 h-4" />
                                      <span>Debit Card (****5678)</span>
                                    </div>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <Button
                          type="submit"
                          className="w-full"
                          disabled={calculatePaymentAmount() <= 0}
                          data-testid="button-review-payment"
                        >
                          Review Payment
                        </Button>
                      </>
                    )}
                  </>
                )}

                {!selectedCardData && (
                  <div className="py-8 text-center text-muted-foreground">
                    <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Select a card to make a payment</p>
                  </div>
                )}
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Payment History
            </CardTitle>
            <CardDescription>Your recent payments</CardDescription>
          </CardHeader>
          <CardContent>
            {payments.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No payment history yet</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id} data-testid={`payment-row-${payment.id}`}>
                      <TableCell data-testid={`text-payment-date-${payment.id}`}>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{formatDate(payment.date)}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono font-medium" data-testid={`text-payment-amount-${payment.id}`}>
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell className="capitalize" data-testid={`text-payment-method-${payment.id}`}>
                        {payment.paymentMethod}
                      </TableCell>
                      <TableCell data-testid={`badge-payment-status-${payment.id}`}>
                        {getStatusBadge(payment.status)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent>
          {!paymentSuccess ? (
            <>
              <DialogHeader>
                <DialogTitle>Confirm Payment</DialogTitle>
                <DialogDescription>Please review your payment details before confirming.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="p-4 rounded-lg bg-muted space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Card</span>
                    <span className="font-medium" data-testid="text-confirm-card">
                      {selectedCardData?.cardType} •••• {selectedCardData?.cardNumber.slice(-4)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Payment Amount</span>
                    <span className="text-xl font-mono font-semibold" data-testid="text-confirm-amount">
                      {formatCurrency(paymentAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Payment Method</span>
                    <span className="font-medium capitalize" data-testid="text-confirm-method">
                      {form.getValues("paymentMethod")} Account
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Processing Date</span>
                    <span className="font-medium">Today</span>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-3 rounded-lg bg-chart-4/10">
                  <AlertCircle className="w-4 h-4 text-chart-4 mt-0.5" />
                  <p className="text-sm text-chart-4">
                    This payment will be processed immediately and cannot be reversed.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowConfirmation(false)} data-testid="button-cancel-payment">
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmPayment}
                  disabled={paymentMutation.isPending}
                  data-testid="button-confirm-payment"
                >
                  {paymentMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Confirm Payment
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <div className="flex flex-col items-center text-center py-4">
                  <div className="w-16 h-16 rounded-full bg-chart-2/10 flex items-center justify-center mb-4">
                    <CheckCircle className="w-8 h-8 text-chart-2" />
                  </div>
                  <DialogTitle className="text-xl">Payment Successful!</DialogTitle>
                  <DialogDescription className="mt-2">
                    Your payment of {formatCurrency(paymentAmount)} has been processed successfully.
                  </DialogDescription>
                </div>
              </DialogHeader>
              <div className="p-4 rounded-lg bg-muted text-center">
                <p className="text-sm text-muted-foreground">Confirmation Number</p>
                <p className="font-mono font-medium mt-1" data-testid="text-confirmation-number">
                  PAY-{Date.now().toString().slice(-8)}
                </p>
              </div>
              <DialogFooter>
                <Button onClick={resetForm} className="w-full" data-testid="button-done">
                  Done
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  CreditCard, 
  Lock, 
  Unlock, 
  Settings, 
  Eye, 
  EyeOff,
  Gift,
  Calendar,
  DollarSign
} from "lucide-react";
import { useState } from "react";
import type { Card as CardType } from "@shared/schema";
import { CreditCardVisual } from "@/components/credit-card-visual";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function CardDetails({ card }: { card: CardType }) {
  const [showDetails, setShowDetails] = useState(false);
  const utilizationPercent = Math.round((card.currentBalance / card.creditLimit) * 100);

  return (
    <Card className="overflow-hidden" data-testid={`card-details-${card.id}`}>
      <CardContent className="p-0">
        <div className="p-6 bg-muted/50">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-shrink-0">
              <CreditCardVisual card={card} size="medium" />
            </div>
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-semibold">{card.cardType} Card</h3>
                    <Badge variant={card.isActive ? "default" : "secondary"}>
                      {card.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    Ending in {card.cardNumber.slice(-4)}
                  </p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowDetails(!showDetails)}
                    data-testid={`button-toggle-details-${card.id}`}
                  >
                    {showDetails ? <EyeOff className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                    {showDetails ? "Hide" : "Show"} Details
                  </Button>
                  <Button variant="outline" size="sm" data-testid={`button-manage-${card.id}`}>
                    <Settings className="w-4 h-4 mr-1" />
                    Manage
                  </Button>
                </div>
              </div>

              {showDetails && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-lg bg-background" data-testid={`card-details-expanded-${card.id}`}>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Card Number</p>
                    <p className="text-sm font-mono mt-1" data-testid={`text-card-number-${card.id}`}>{card.cardNumber.replace(/(\d{4})/g, "$1 ").trim()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Expiry Date</p>
                    <p className="text-sm font-mono mt-1" data-testid={`text-expiry-${card.id}`}>{card.expiryDate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">CVV</p>
                    <p className="text-sm font-mono mt-1" data-testid={`text-cvv-${card.id}`}>•••</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Cardholder</p>
                    <p className="text-sm mt-1" data-testid={`text-cardholder-${card.id}`}>{card.cardholderName}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <DollarSign className="w-4 h-4" />
                <span className="text-sm">Current Balance</span>
              </div>
              <p className="text-2xl font-semibold font-mono" data-testid={`text-balance-${card.id}`}>
                {formatCurrency(card.currentBalance)}
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <CreditCard className="w-4 h-4" />
                <span className="text-sm">Available Credit</span>
              </div>
              <p className="text-2xl font-semibold font-mono text-chart-2" data-testid={`text-available-${card.id}`}>
                {formatCurrency(card.availableCredit)}
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Gift className="w-4 h-4" />
                <span className="text-sm">Rewards Points</span>
              </div>
              <p className="text-2xl font-semibold font-mono" data-testid={`text-rewards-${card.id}`}>
                {card.rewardsPoints.toLocaleString()}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Credit Utilization</span>
              <span className={`text-sm font-medium ${utilizationPercent > 70 ? "text-destructive" : utilizationPercent > 30 ? "text-chart-4" : "text-chart-2"}`}>
                {utilizationPercent}%
              </span>
            </div>
            <Progress value={utilizationPercent} className="h-2" />
            <div className="flex items-center justify-between mt-1">
              <span className="text-xs text-muted-foreground">{formatCurrency(card.currentBalance)}</span>
              <span className="text-xs text-muted-foreground">{formatCurrency(card.creditLimit)} limit</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Payment Due</p>
                <p className="text-xs text-muted-foreground" data-testid={`text-due-date-${card.id}`}>
                  {new Date(card.paymentDueDate).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Minimum Due</p>
              <p className="text-lg font-semibold font-mono" data-testid={`text-minimum-due-${card.id}`}>{formatCurrency(card.minimumPayment)}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant={card.isActive ? "destructive" : "default"} size="sm" data-testid={`button-lock-${card.id}`}>
              {card.isActive ? <Lock className="w-4 h-4 mr-1" /> : <Unlock className="w-4 h-4 mr-1" />}
              {card.isActive ? "Lock Card" : "Unlock Card"}
            </Button>
            <Button variant="outline" size="sm" data-testid={`button-set-pin-${card.id}`}>
              Set PIN
            </Button>
            <Button variant="outline" size="sm" data-testid={`button-travel-notice-${card.id}`}>
              Travel Notice
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Cards() {
  const { data: cards = [], isLoading } = useQuery<CardType[]>({
    queryKey: ["/api/cards"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-96" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-cards-title">My Cards</h1>
        <p className="text-muted-foreground mt-1">Manage your credit cards and view details.</p>
      </div>

      {cards.length === 0 ? (
        <Card className="p-12 text-center">
          <CreditCard className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">No Cards Found</h3>
          <p className="text-muted-foreground mb-4">You don't have any credit cards yet.</p>
          <Button data-testid="button-apply-card">Apply for a Card</Button>
        </Card>
      ) : (
        <div className="space-y-6">
          {cards.map((card) => (
            <CardDetails key={card.id} card={card} />
          ))}
        </div>
      )}
    </div>
  );
}

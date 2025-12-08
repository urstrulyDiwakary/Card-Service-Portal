import { Wifi } from "lucide-react";
import type { Card } from "@shared/schema";

interface CreditCardVisualProps {
  card: Card;
  size?: "small" | "medium" | "large";
}

function maskCardNumber(cardNumber: string) {
  const last4 = cardNumber.slice(-4);
  return `•••• •••• •••• ${last4}`;
}

function getCardGradient(cardType: string) {
  switch (cardType.toLowerCase()) {
    case "platinum":
      return "from-slate-700 via-slate-600 to-slate-800";
    case "gold":
      return "from-amber-600 via-yellow-500 to-amber-700";
    case "signature":
      return "from-indigo-900 via-purple-800 to-indigo-950";
    default:
      return "from-blue-700 via-blue-600 to-blue-800";
  }
}

function getCardLogo(cardType: string) {
  return cardType.charAt(0).toUpperCase() + cardType.slice(1);
}

export function CreditCardVisual({ card, size = "medium" }: CreditCardVisualProps) {
  const sizeClasses = {
    small: "w-48 h-28",
    medium: "w-72 h-44",
    large: "w-96 h-60",
  };

  const textSizes = {
    small: {
      number: "text-sm",
      label: "text-[8px]",
      value: "text-[10px]",
      type: "text-xs",
    },
    medium: {
      number: "text-lg",
      label: "text-[10px]",
      value: "text-xs",
      type: "text-sm",
    },
    large: {
      number: "text-2xl",
      label: "text-xs",
      value: "text-sm",
      type: "text-base",
    },
  };

  const gradient = getCardGradient(card.cardType);
  const sizes = textSizes[size];

  return (
    <div
      className={`${sizeClasses[size]} rounded-xl bg-gradient-to-br ${gradient} p-4 flex flex-col justify-between relative overflow-hidden`}
      data-testid={`card-visual-${card.id}`}
    >
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
      </div>
      
      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-6 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-sm" />
          <Wifi className="w-4 h-4 text-white/70 rotate-90" />
        </div>
        <span className={`${sizes.type} font-semibold text-white/90 uppercase tracking-wider`}>
          {getCardLogo(card.cardType)}
        </span>
      </div>

      <div className="relative z-10 space-y-3">
        <p className={`${sizes.number} font-mono text-white tracking-widest`}>
          {maskCardNumber(card.cardNumber)}
        </p>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className={`${sizes.label} text-white/60 uppercase tracking-wider`}>Card Holder</p>
            <p className={`${sizes.value} text-white font-medium uppercase tracking-wide`}>
              {card.cardholderName}
            </p>
          </div>
          <div>
            <p className={`${sizes.label} text-white/60 uppercase tracking-wider`}>Expires</p>
            <p className={`${sizes.value} text-white font-mono`}>{card.expiryDate}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

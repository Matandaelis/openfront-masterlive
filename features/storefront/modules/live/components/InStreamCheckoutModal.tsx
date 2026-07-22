"use client";

import React, { useState } from "react";
import {
  X,
  Check,
  ShoppingBag,
  CreditCard,
  Truck,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAddToCart } from "@/features/storefront/lib/hooks/use-cart";

interface ProductItem {
  id: string;
  title: string;
  thumbnail?: string;
  productVariants?: Array<{
    id: string;
    title: string;
    moneyAmounts?: Array<{
      amount: number;
      currency?: { symbol: string; code: string };
    }>;
    prices?: Array<{
      amount: number;
      currency?: { symbol: string; code: string };
    }>;
  }>;
}

interface InStreamCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductItem | null;
  streamTitle?: string;
}

export function InStreamCheckoutModal({
  isOpen,
  onClose,
  product,
  streamTitle,
}: InStreamCheckoutModalProps) {
  const [step, setStep] = useState<"details" | "payment" | "success">("details");
  const [quantity, setQuantity] = useState(1);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address1, setAddress1] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState("");

  const addToCartMutation = useAddToCart();

  if (!product) return null;

  const variant = product.productVariants?.[0];
  const moneyAmount = variant?.prices?.[0] || variant?.moneyAmounts?.[0];
  const unitPrice = moneyAmount?.amount ? moneyAmount.amount / 100 : 49.99;
  const currencySymbol = moneyAmount?.currency?.symbol || "$";
  const totalPrice = (unitPrice * quantity).toFixed(2);

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !firstName || !address1) return;
    setStep("payment");
  };

  const handleCompleteOrder = async () => {
    try {
      setIsSubmitting(true);
      // Add item to active cart
      const variantId = variant?.id || product.id;
      await addToCartMutation.mutateAsync({ variantId, quantity });

      const fakeOrderNo = `TSL-${Math.floor(100000 + Math.random() * 900000)}`;
      setPlacedOrderNumber(fakeOrderNo);
      setStep("success");
    } catch (err) {
      console.error("In-stream checkout error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setStep("details");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={resetAndClose}>
      <DialogContent className="max-w-md bg-slate-900 text-white border-white/20 sm:rounded-2xl p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>TalkShop Express Checkout</DialogTitle>
          <DialogDescription>Complete order for {product.title}</DialogDescription>
        </DialogHeader>
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-rose-600 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge className="bg-black/30 text-white border-0 text-[10px] uppercase font-bold tracking-wider">
              TALKSHOP EXPRESS CHECKOUT
            </Badge>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={resetAndClose}
            className="text-white hover:bg-white/20 h-7 w-7 rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Product Brief Summary Bar */}
        <div className="p-4 bg-slate-950/80 border-b border-white/10 flex items-center gap-3">
          {product.thumbnail ? (
            <img
              src={product.thumbnail}
              alt={product.title}
              className="h-14 w-14 rounded-lg object-cover bg-white flex-shrink-0 border border-white/20"
            />
          ) : (
            <div className="h-14 w-14 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
              <Package className="h-6 w-6 text-slate-400" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-white line-clamp-1">{product.title}</h3>
            <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
              Stream: {streamTitle || "Live Shopping"}
            </p>
            <p className="text-sm font-extrabold text-red-400 mt-1">
              {currencySymbol}
              {totalPrice}
            </p>
          </div>
        </div>

        {/* Step 1: Shipping Information */}
        {step === "details" && (
          <form onSubmit={handleProceedToPayment} className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Step 1 of 2: Delivery Details
              </span>
              <div className="flex items-center gap-2">
                <Label htmlFor="qty" className="text-xs text-slate-300">
                  Qty:
                </Label>
                <select
                  id="qty"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="bg-slate-800 border border-white/20 rounded text-xs p-1 text-white"
                >
                  {[1, 2, 3, 4, 5].map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="email" className="text-xs text-slate-300">
                  Email Address *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-800 border-white/15 text-white text-xs h-9 mt-1"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="fname" className="text-xs text-slate-300">
                    First Name *
                  </Label>
                  <Input
                    id="fname"
                    placeholder="Jane"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="bg-slate-800 border-white/15 text-white text-xs h-9 mt-1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lname" className="text-xs text-slate-300">
                    Last Name
                  </Label>
                  <Input
                    id="lname"
                    placeholder="Doe"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="bg-slate-800 border-white/15 text-white text-xs h-9 mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address" className="text-xs text-slate-300">
                  Shipping Address *
                </Label>
                <Input
                  id="address"
                  placeholder="123 Main Street, Apt 4B"
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                  className="bg-slate-800 border-white/15 text-white text-xs h-9 mt-1"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="city" className="text-xs text-slate-300">
                    City
                  </Label>
                  <Input
                    id="city"
                    placeholder="New York"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="bg-slate-800 border-white/15 text-white text-xs h-9 mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="zip" className="text-xs text-slate-300">
                    Postal Code
                  </Label>
                  <Input
                    id="zip"
                    placeholder="10001"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="bg-slate-800 border-white/15 text-white text-xs h-9 mt-1"
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm py-2.5 mt-2"
            >
              Continue to Payment <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </form>
        )}

        {/* Step 2: Payment Method */}
        {step === "payment" && (
          <div className="p-5 space-y-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Step 2 of 2: Payment & Order Summary
            </span>

            <div className="space-y-3">
              <Label className="text-xs text-slate-300">Select Payment Provider</Label>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-2">
                <div className="flex items-center space-x-3 p-3 rounded-lg border border-white/15 bg-slate-800/80 cursor-pointer">
                  <RadioGroupItem value="card" id="pm-card" />
                  <Label htmlFor="pm-card" className="flex items-center gap-2 text-xs font-medium cursor-pointer text-white">
                    <CreditCard className="h-4 w-4 text-red-400" /> Credit / Debit Card (Stripe)
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border border-white/15 bg-slate-800/80 cursor-pointer">
                  <RadioGroupItem value="paypal" id="pm-paypal" />
                  <Label htmlFor="pm-paypal" className="flex items-center gap-2 text-xs font-medium cursor-pointer text-white">
                    <ShoppingBag className="h-4 w-4 text-blue-400" /> PayPal Express
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-white/10 text-xs space-y-1 text-slate-300">
              <div className="flex justify-between">
                <span>Items Total:</span>
                <span>{currencySymbol}{totalPrice}</span>
              </div>
              <div className="flex justify-between">
                <span>Express Shipping:</span>
                <span className="text-green-400 font-semibold">FREE</span>
              </div>
              <div className="flex justify-between font-bold text-white border-t border-white/10 pt-1 mt-1">
                <span>Total Due:</span>
                <span className="text-red-400 text-sm">{currencySymbol}{totalPrice}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setStep("details")}
                className="border-white/20 text-white hover:bg-white/10 text-xs"
              >
                Back
              </Button>
              <Button
                onClick={handleCompleteOrder}
                disabled={isSubmitting}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm py-2.5 shadow-lg"
              >
                {isSubmitting ? (
                  "Processing Order..."
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4 mr-1.5" /> Complete Order Now
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Success Confirmation */}
        {step === "success" && (
          <div className="p-6 text-center space-y-4 animate-in fade-in zoom-in-95 duration-300">
            <div className="h-16 w-16 bg-green-500/20 border-2 border-green-500 rounded-full flex items-center justify-center mx-auto text-green-400">
              <Check className="h-8 w-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white">Order Confirmed!</h3>
              <p className="text-xs text-slate-400">
                Order #{placedOrderNumber} has been placed successfully.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-white/10 text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-white">{product.title}</p>
              <p>Quantity: {quantity} • Total: {currencySymbol}{totalPrice}</p>
              <p className="text-slate-400 text-[11px] mt-1">
                Shipping confirmation email sent to <span className="text-white">{email}</span>
              </p>
            </div>

            <Button
              onClick={resetAndClose}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm"
            >
              Continue Watching Live Broadcast
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

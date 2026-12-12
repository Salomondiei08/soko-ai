"use client";

import React, { useState } from "react";
import {
  StoreThemeConfig,
  CartItem,
  DeliveryZone,
  OrderLineItem,
} from "@/types/store";
import { X, MapPin, User, Smartphone } from "lucide-react";
import { paymentLabels } from "@/lib/payment-labels";

interface AfricanCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreThemeConfig;
  cart: CartItem[];
  onOrderSuccess: (order: {
    customerName: string;
    customerPhone: string;
    zone: DeliveryZone;
    landmark: string;
    paymentMethod: string;
    total: number;
    items: OrderLineItem[];
  }) => void | Promise<void>;
}

export function AfricanCheckoutModal({
  isOpen,
  onClose,
  store,
  cart,
  onOrderSuccess,
}: AfricanCheckoutModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    store.deliveryZones[0]?.id || "",
  );
  const [deliveryLandmark, setDeliveryLandmark] = useState("");
  const [choice, setChoice] = useState<keyof typeof paymentLabels>();
  const methods: (keyof typeof paymentLabels)[] = [...store.paymentMethods];
  if (store.merchantWhatsapp) methods.push("whatsapp");
  const paymentMethod =
    choice && methods.includes(choice) ? choice : methods[0];
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const selectedZone =
    store.deliveryZones.find((z) => z.id === selectedZoneId) ||
    store.deliveryZones[0];
  const itemsTotal = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  );
  const deliveryFee = selectedZone ? selectedZone.fee : 0;
  const grandTotal = itemsTotal + deliveryFee;

  const formatPrice = (amount: number) => {
    return `${amount.toLocaleString("fr-FR")} ${store.currencySymbol}`;
  };

  // Build formatted WhatsApp message
  const generateWhatsAppMessage = () => {
    let msg = `*🛒 NOUVELLE COMMANDE — ${store.storeName.toUpperCase()}*\n\n`;
    msg += `👤 *Client :* ${customerName || "Client"}\n`;
    msg += `📞 *Téléphone :* ${customerPhone || "Non renseigné"}\n`;
    msg += `📍 *Zone :* ${selectedZone?.name || "Non spécifiée"}\n`;
    if (deliveryLandmark) {
      msg += `📌 *Repère :* ${deliveryLandmark}\n`;
    }
    msg += `\n*📦 ARTICLES :*\n`;
    cart.forEach((item) => {
      msg += `• ${item.quantity}x ${item.product.name} — ${formatPrice(item.product.price * item.quantity)}\n`;
    });
    msg += `\n💵 *Sous-total :* ${formatPrice(itemsTotal)}\n`;
    msg += `🛵 *Livraison :* ${formatPrice(deliveryFee)}\n`;
    msg += `✨ *TOTAL À PAYER :* ${formatPrice(grandTotal)}\n`;
    msg += `Mode choisi : ${paymentLabels[paymentMethod]}\n`;
    msg += `_Commande passée via ${store.storeName}_`;
    return encodeURIComponent(msg);
  };

  const handleConfirmOrder = async () => {
    if (isProcessing) return;
    if (
      !customerName.trim() ||
      customerPhone.replace(/\D/g, "").length < 8 ||
      !deliveryLandmark.trim()
    ) {
      setError(
        "Indiquez votre nom, un numéro valide et un repère de livraison.",
      );
      return;
    }
    if (!selectedZone || !paymentMethod || !cart.length) {
      setError(
        "La commande est incomplète. Vérifiez le panier et la livraison.",
      );
      return;
    }
    if (paymentMethod === "whatsapp") {
      window.open(
        `https://wa.me/${store.merchantWhatsapp.replace(/\D/g, "")}?text=${generateWhatsAppMessage()}`,
        "_blank",
        "noopener,noreferrer",
      );
      return;
    }
    setError("");
    setIsProcessing(true);
    try {
      await onOrderSuccess({
        customerName,
        customerPhone,
        zone: selectedZone,
        landmark: deliveryLandmark,
        paymentMethod,
        total: grandTotal,
        items: cart.map(({ product, quantity }) => ({
          productId: product.id,
          productName: product.name,
          quantity,
          unitPrice: product.price,
        })),
      });
    } catch {
      setError("Enregistrement non confirmé. Votre panier est conservé.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-2 @2xl/shop:p-4 animate-in fade-in duration-200">
      <div role="dialog" aria-modal="true" aria-label="Finaliser votre commande" className="relative w-full max-w-xl max-h-[min(94dvh,100%)] overflow-y-auto rounded-2xl bg-zinc-950 border border-zinc-700/60 shadow-2xl p-4 @2xl/shop:p-6 text-zinc-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-semibold tracking-tight text-white">
                Finaliser votre commande
              </h3>
            </div>
            <p className="text-sm text-zinc-300 mt-0.5">{store.storeName}</p>
          </div>
          <button
            aria-label="Fermer"
            disabled={isProcessing}
            onClick={onClose}
            className="rounded-full min-h-11 min-w-11 p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 pt-4">
          {/* 1. Coordonnées client */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-white flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-zinc-100" /> Vos informations
            </label>
            <div className="grid grid-cols-1 @2xl/shop:grid-cols-2 gap-3">
              <div>
                <input
                  type="text"
                  aria-label="Nom complet"
                  autoComplete="name"
                  placeholder="Votre nom complet"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl bg-zinc-800/80 border border-zinc-700 px-3.5 py-2.5 text-base text-white placeholder-zinc-400 focus:outline-none focus:border-zinc-200"
                />
              </div>
              <div>
                <input
                  type="tel"
                  aria-label="Téléphone"
                  autoComplete="tel"
                  placeholder="Téléphone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-xl bg-zinc-800/80 border border-zinc-700 px-3.5 py-2.5 text-base text-white placeholder-zinc-400 focus:outline-none focus:border-zinc-200"
                />
              </div>
            </div>
          </div>

          {/* 2. Logistique & Repère Africain */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-white flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-zinc-100" /> Livraison
            </label>

            <div className="space-y-2">
              <label className="text-sm text-zinc-300">Zone</label>
              <div className="grid grid-cols-1 @2xl/shop:grid-cols-2 gap-2">
                {store.deliveryZones.map((zone) => (
                  <button
                    key={zone.id}
                    aria-pressed={selectedZoneId === zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition ${
                      selectedZoneId === zone.id
                        ? "border-zinc-200 bg-zinc-800 text-white font-medium"
                        : "border-zinc-800 bg-zinc-800/40 text-zinc-300 hover:border-zinc-700"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium">{zone.name}</div>
                      <div className="text-[13px] text-zinc-400 mt-0.5">
                        {zone.estimatedTime}
                      </div>
                    </div>
                    <div className="text-sm font-semibold tabular-nums whitespace-nowrap text-zinc-100">
                      {formatPrice(zone.fee)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm text-zinc-300 block mb-1">
                Repère pour le livreur
              </label>
              <input
                type="text"
                aria-label="Repère pour le livreur"
                placeholder="Ex. près de la pharmacie"
                value={deliveryLandmark}
                onChange={(e) => setDeliveryLandmark(e.target.value)}
                className="w-full rounded-xl bg-zinc-800/80 border border-zinc-700 px-3.5 py-2.5 text-base text-white placeholder-zinc-400 focus:outline-none focus:border-zinc-200"
              />
            </div>
          </div>

          {/* 3. Mode de paiement */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-white flex items-center gap-1.5">
              <Smartphone className="h-3.5 w-3.5 text-zinc-100" /> Mode de
              règlement
            </label>

            <div className="flex flex-wrap gap-2">
              {methods.map((method) => (
                <button
                  key={method}
                  type="button"
                  aria-pressed={paymentMethod === method}
                  onClick={() => setChoice(method)}
                  className="min-h-11 rounded-xl border border-zinc-600 px-4 text-sm aria-pressed:border-zinc-200 aria-pressed:bg-zinc-800"
                >
                  {paymentLabels[method]}
                </button>
              ))}
            </div>
            <p className="text-sm text-zinc-300">
              Aucun paiement en ligne. Le règlement se fait avec la boutique.
            </p>
          </div>

          {/* Récapitulatif montants */}
          <div className="rounded-2xl bg-zinc-800/60 border border-zinc-700/70 p-4 space-y-2">
            <div className="flex justify-between gap-2 text-sm text-zinc-300">
              <span>
                Total articles ({cart.reduce((a, b) => a + b.quantity, 0)})
              </span>
              <span className="whitespace-nowrap tabular-nums">{formatPrice(itemsTotal)}</span>
            </div>
            <div className="flex justify-between gap-2 text-sm text-zinc-300">
              <span>Frais de livraison ({selectedZone?.name})</span>
              <span className="whitespace-nowrap tabular-nums">{formatPrice(deliveryFee)}</span>
            </div>
            <div className="border-t border-zinc-700 pt-2 flex justify-between text-lg font-semibold tabular-nums text-white">
              <span>Total</span>
              <span className="whitespace-nowrap text-zinc-100">{formatPrice(grandTotal)}</span>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-rose-200">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={handleConfirmOrder}
            disabled={isProcessing}
            className="w-full rounded-xl bg-white px-4 py-3 text-base font-semibold text-zinc-950 disabled:opacity-60"
          >
            {isProcessing
              ? "Enregistrement…"
              : paymentMethod === "whatsapp"
                ? "Continuer sur WhatsApp"
                : "Confirmer la commande"}
          </button>
        </div>
      </div>
    </div>
  );
}

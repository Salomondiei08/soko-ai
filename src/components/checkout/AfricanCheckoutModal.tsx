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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-slate-900 border border-slate-700/60 shadow-2xl p-4 sm:p-6 text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="text-xl font-bold tracking-tight text-white">
                Finaliser votre commande
              </h3>
            </div>
            <p className="text-sm text-slate-300 mt-0.5">{store.storeName}</p>
          </div>
          <button
            aria-label="Fermer"
            disabled={isProcessing}
            onClick={onClose}
            className="rounded-full min-h-11 min-w-11 p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 pt-4">
          {/* 1. Coordonnées client */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-white flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-blue-300" /> Vos informations
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <input
                  type="text"
                  aria-label="Nom complet"
                  autoComplete="name"
                  placeholder="Votre nom complet"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl bg-slate-800/80 border border-slate-700 px-3.5 py-2.5 text-base text-white placeholder-slate-400 focus:outline-none focus:border-blue-400"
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
                  className="w-full rounded-xl bg-slate-800/80 border border-slate-700 px-3.5 py-2.5 text-base text-white placeholder-slate-400 focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>
          </div>

          {/* 2. Logistique & Repère Africain */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-white flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-blue-300" /> Livraison
            </label>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Zone</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {store.deliveryZones.map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border text-left transition ${
                      selectedZoneId === zone.id
                        ? "border-blue-400 bg-blue-500/10 text-white font-medium"
                        : "border-slate-800 bg-slate-800/40 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-medium">{zone.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {zone.estimatedTime}
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-blue-300">
                      {formatPrice(zone.fee)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm text-slate-300 block mb-1">
                Repère pour le livreur
              </label>
              <input
                type="text"
                aria-label="Repère pour le livreur"
                placeholder="Ex. près de la pharmacie"
                value={deliveryLandmark}
                onChange={(e) => setDeliveryLandmark(e.target.value)}
                className="w-full rounded-xl bg-slate-800/80 border border-slate-700 px-3.5 py-2.5 text-base text-white placeholder-slate-400 focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>

          {/* 3. Mode de paiement */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-white flex items-center gap-1.5">
              <Smartphone className="h-3.5 w-3.5 text-blue-300" /> Mode de
              règlement
            </label>

            <div className="flex flex-wrap gap-2">
              {methods.map((method) => (
                <button
                  key={method}
                  type="button"
                  aria-pressed={paymentMethod === method}
                  onClick={() => setChoice(method)}
                  className="min-h-11 rounded-xl border border-slate-600 px-4 text-sm aria-pressed:border-blue-300 aria-pressed:bg-blue-900"
                >
                  {paymentLabels[method]}
                </button>
              ))}
            </div>
            <p className="text-sm text-slate-300">
              Aucun paiement en ligne. Le règlement se fait avec la boutique.
            </p>
          </div>

          {/* Récapitulatif montants */}
          <div className="rounded-2xl bg-slate-800/60 border border-slate-700/70 p-4 space-y-2">
            <div className="flex justify-between gap-2 text-sm text-slate-300">
              <span>
                Total articles ({cart.reduce((a, b) => a + b.quantity, 0)})
              </span>
              <span>{formatPrice(itemsTotal)}</span>
            </div>
            <div className="flex justify-between gap-2 text-sm text-slate-300">
              <span>Frais de livraison ({selectedZone?.name})</span>
              <span>{formatPrice(deliveryFee)}</span>
            </div>
            <div className="border-t border-slate-700 pt-2 flex justify-between text-base font-bold text-white">
              <span>Total net</span>
              <span className="text-blue-300">{formatPrice(grandTotal)}</span>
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
            className="w-full rounded-xl bg-blue-600 px-4 py-3 text-base font-semibold text-white disabled:opacity-60"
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

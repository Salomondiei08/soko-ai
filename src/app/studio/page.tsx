"use client";

import React, { useState } from "react";
import { StoreThemeConfig, PlacedOrder, OrderLineItem } from "@/types/store";

import { LovableWorkspace } from "@/components/studio/LovableWorkspace";
import { createStoreFromPromptAndAnswers } from "@/lib/design-directions";
import { useSearchParams, useRouter } from "next/navigation";

export default function StudioPage() {
  return (
    <React.Suspense>
      <GuidedStudio />
    </React.Suspense>
  );
}

function GuidedStudio() {
  const router = useRouter();
  const defaultPrompt = useSearchParams().get("prompt")?.trim() || "";
  const { store: initialStore, directions: initialDirs } = React.useMemo(
    () => createStoreFromPromptAndAnswers(defaultPrompt),
    [defaultPrompt],
  );

  const [store, setStore] = useState<StoreThemeConfig>(initialStore);
  const [orders, setOrders] = useState<PlacedOrder[]>([]);

  const handleNewOrder = (orderData: {
    customerName: string;
    customerPhone: string;
    zone: { id: string; name: string; fee: number };
    landmark: string;
    paymentMethod: string;
    total: number;
    items: OrderLineItem[];
  }) => {
    const newOrder: PlacedOrder = {
      id: `ord-${Date.now()}`,
      createdAt: Date.now(),
      customer: {
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone,
        deliveryZoneId: orderData.zone.name,
        deliveryLandmark: orderData.landmark,
        paymentMethod: orderData.paymentMethod as
          "wave" | "orange_money" | "cod",
      },
      items: orderData.items.flatMap((item) => {
        const product = store.products.find((p) => p.id === item.productId);
        return product ? [{ product, quantity: item.quantity }] : [];
      }),
      subtotal: orderData.total - orderData.zone.fee,
      deliveryFee: orderData.zone.fee,
      total: orderData.total,
      paymentStatus: "pending",
      orderStatus: "new",
    };

    setOrders((prev) => [newOrder, ...prev]);
  };

  return (
    <LovableWorkspace
      store={store}
      setStore={setStore}
      orders={orders}
      initialPrompt={defaultPrompt}
      initialDirections={initialDirs}
      onBackToHome={() => router.push("/")}
      onNewOrder={handleNewOrder}
    />
  );
}

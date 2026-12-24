"use client";

import { Button } from "@/components/ui/Button";

/** The data of the panel did not arrive. */
export default function PanelError() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <title>Panel açılamadı — Vendora</title>
      <div className="max-w-120 rounded-xl bg-ground p-8 text-center">
        <h1 className="text-title font-semibold">Mağazanın verileri yüklenemedi</h1>
        <p className="mt-2 mb-5 text-sm text-body">Verilerin duruyor, yalnızca şu an ulaşamadık. Biraz sonra tekrar dene.</p>
        <Button onClick={() => location.reload()}>Tekrar dene</Button>
      </div>
    </main>
  );
}

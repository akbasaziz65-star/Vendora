"use client";

import { EmptyScene } from "@/components/panel/empty/EmptyScene";
import { Button } from "@/components/ui/Button";

/** The data of the panel did not arrive. */
export default function PanelError() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <title>Panel açılamadı — Vendora</title>
      <div className="stagger max-w-120 animate-scale-in rounded-xl bg-ground p-8 text-center [&>*]:animate-fade-up">
        <EmptyScene name="broken" className="mb-4" />
        <h1 className="text-title font-semibold">Mağazanın verileri yüklenemedi</h1>
        <p className="mt-2 mb-5 text-sm text-body">Verilerin duruyor, yalnızca şu an ulaşamadık. Biraz sonra tekrar dene.</p>
        <Button onClick={() => location.reload()}>Tekrar dene</Button>
      </div>
    </main>
  );
}

/** `soon` is planned and not available yet. Never word it as a working feature. */
export type ServiceStatus = "core" | "ai" | "soon";

export type Service = {
  /** Stable name for keys and element ids. */
  id: string;
  title: string;
  status: ServiceStatus;
  /** One line that also stands without the rest. */
  summary: string;
  description: string;
  /** What the seller gains, or for `soon` the aim. No figures or promises. */
  benefit: string;
};

/** In the order of the design. Plain text only, so any page can use it. */
export const services: readonly Service[] = [
  {
    id: "product-listing",
    title: "Fotoğraftan ürün ilanı",
    status: "core",
    summary: "Fotoğrafı yükle, ilan taslağın hazırlansın.",
    description:
      "Ajan ürünü tanır; başlığı, açıklamayı, kategoriyi ve anahtar kelimeleri yazar. Sen istediğin yeri değiştirir, uygun bulursan onaylarsın.",
    benefit: "Boş sayfadan başlamazsın",
  },
  {
    id: "customer-questions",
    title: "Müşteri sorusu asistanı",
    status: "ai",
    summary: "Gelen sorulara mağazanın tonunda taslak cevap.",
    description:
      "“Kargom nerede?” ya da “Bulaşık makinesine girer mi?” gibi sorular için mağaza bilgilerine bakarak cevap taslağı hazırlar. Emin olmadığını sana sorar, izinsiz cevap göndermez.",
    benefit: "Aynı cevabı tekrar tekrar yazmazsın",
  },
  {
    id: "stock-price-alerts",
    title: "Akıllı stok ve fiyat uyarıları",
    status: "ai",
    summary: "Sorun büyümeden haber verir, ne yapabileceğini söyler.",
    description:
      "Stoğu bitmek üzere olan ürünü ve benzerlerinden pahalı kalan fiyatı öne çıkarır. Stoğu ya da fiyatı kendiliğinden değiştirmez, karar senindir.",
    benefit: "Önce neye bakacağını bilirsin",
  },
  {
    id: "weekly-summary",
    title: "Haftalık satış özeti",
    status: "ai",
    summary: "Haftanı düz cümlelerle, 5 maddede anlatır.",
    description:
      "Her pazartesi neyin sattığını, neyin satmadığını ve neyi değiştirebileceğini yazar. Önerilerden hangisini uygulayacağını sen seçersin.",
    benefit: "Rapor okumadan karar verirsin",
  },
  {
    id: "stock-sync",
    title: "Çoklu pazaryeri stok eşitleme",
    status: "soon",
    summary: "Pazaryerlerindeki stoğu birlikte yönetmen için hazırlanıyor.",
    description:
      "Bir pazaryerinde satış olduğunda diğerlerindeki stoğun da güncellenmesini hedefliyoruz. Bu özellik henüz kullanıma açık değil.",
    benefit: "Amaç: tükenen ürünün satışta kalmaması",
  },
];

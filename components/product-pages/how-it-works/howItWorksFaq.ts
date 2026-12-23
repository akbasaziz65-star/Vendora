import type { FAQItem } from "../shared/FAQAccordion";

/** Say plainly what is not decided yet instead of promising it. */
export const howItWorksFaq: readonly FAQItem[] = [
  {
    id: "mistakes",
    question: "Yapay zekâ yanlış bir şey yazarsa ne olur?",
    answer:
      "Taslağı önce sen görürsün. Yanlış bir bilgi varsa düzeltir, sonra onaylarsın. Ajanın emin olamadığı taslaklar her durumda onay kuyruğuna gelir.",
  },
  {
    id: "marketplaces",
    question: "Hangi pazaryerleriyle çalışıyor?",
    answer:
      "Desteklenecek pazaryerlerinin listesi henüz kesinleşmedi. Bu sayfadaki pazaryeri adları yalnızca örnek ekranın parçası.",
  },
  {
    id: "skills",
    question: "Teknik bilgi gerekiyor mu?",
    answer:
      "Hayır. Vendora’yı teknik bilgi olmadan kullanman için tasarlıyoruz. Fotoğraf yükler, hazırlanan taslağı okur ve kararını verirsin.",
  },
  {
    id: "data",
    question: "Verilerim ne için kullanılıyor?",
    answer:
      "Ürün ve sipariş bilgilerin; ilanlarını, cevap taslaklarını ve önerilerini hazırlamak için kullanılır. Verilerin nasıl saklandığını gizlilik metninde açıklayacağız, bu metin henüz yayınlanmadı.",
  },
];

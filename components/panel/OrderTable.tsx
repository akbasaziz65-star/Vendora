import { exactMoney, shortDate } from "@/lib/panel/format";
import type { Order } from "@/lib/panel/types";
import { Avatar } from "./Avatar";
import { EmptyState } from "./Notes";
import { OrderBadge } from "./StatusBadge";

const head = "pb-0 font-normal";
const cell = "bg-card py-3";

/** Every row is a card of its own. Phones read the date under the name. */
export function OrderTable({ orders, caption }: { orders: readonly Order[]; caption: string }) {
  return (
    <table className="-my-3 w-full border-separate border-spacing-x-0 border-spacing-y-3 text-left text-ui">
      <caption className="sr-only">{caption}</caption>
      <thead className="relative top-3 text-xs text-muted">
        <tr>
          <th scope="col" className={`${head} pl-5`}>Müşteri</th>
          <th scope="col" className={`${head} max-md:hidden`}>Tarih</th>
          <th scope="col" className={`${head} max-sm:hidden`}>Durum</th>
          <th scope="col" className={`${head} pr-5 text-right`}>Tutar</th>
        </tr>
      </thead>
      <tbody className="stagger">
        {orders.map(({ number, customer, orderedAt, status, total }, index) => (
          <tr key={number} id={number} className="animate-fade-up">
            <th scope="row" className={`${cell} rounded-l-md pl-5 font-normal`}>
              <span className="flex items-center gap-3">
                <Avatar name={customer} index={index} className="size-10 text-ui max-[22rem]:hidden" />
                <span>
                  <span className="block text-sm leading-snug font-medium">{customer}</span>
                  <span className="block text-xs text-muted">#{number}</span>
                  <span className="block text-xs text-muted md:hidden">{shortDate(orderedAt)}</span>
                  <span className="mt-1 block sm:hidden">
                    <OrderBadge status={status} />
                  </span>
                </span>
              </span>
            </th>
            <td className={`${cell} whitespace-nowrap text-body max-md:hidden`}>{shortDate(orderedAt)}</td>
            <td className={`${cell} max-sm:hidden`}>
              <OrderBadge status={status} />
            </td>
            <td className={`${cell} rounded-r-md pr-5 text-right text-sm font-medium whitespace-nowrap`}>
              <span className="inline-block">{exactMoney(total)}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function NoOrders() {
  return <EmptyState scene="orders" title="Henüz sipariş yok">Mağazan bağlandığında gelen siparişler burada listelenir.</EmptyState>;
}

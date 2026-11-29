import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Banknote,
  Check,
  Citrus,
  Drumstick,
  Flame,
  Minus,
  Plus,
  Smartphone,
  Store,
  Truck,
  Utensils,
  Wallet,
  X,
} from "lucide-react";
import {
  addonsFor,
  categories,
  flavors,
  itemById,
  items,
  lemonadeFlavors,
  type Addon,
  type CategoryId,
  type Flavor,
  type MenuItem,
} from "@/menu";
import {
  cartCount,
  cartSubtotal,
  lineTotal,
  useOrder,
  type CartLine,
  type Fulfillment,
} from "@/order-store";

const LIVE =
  "LIVE NOW: 4423 Cherry Rd  •  West Palm Beach  •  Open until 11 PM  •  Est. prep 12–15 mins";

const categoryIcon = {
  popular: Flame,
  wings: Drumstick,
  fries: Utensils,
  drinks: Citrus,
} as const;

function money(cents: number) {
  if (cents % 100 === 0) return `$${cents / 100}`;
  return `$${(cents / 100).toFixed(2)}`;
}

function wingFlavorCap(item: MenuItem) {
  const count = Number(item.name.match(/\d+/)?.[0] ?? 6);
  if (count >= 50) return 5;
  if (count >= 40) return 4;
  if (count >= 30) return 3;
  if (count >= 10) return 2;
  return 1;
}

function digits(value: string) {
  return value.replace(/\D/g, "");
}

function formatPhone(raw: string) {
  const d = digits(raw).slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

function Spice({ level, onDark }: { level: Flavor["spice"]; onDark?: boolean }) {
  if (level === 0) {
    return <span className={onDark ? "text-cream/80" : "text-muted"}>Mild</span>;
  }
  return (
    <span className="inline-flex text-flame" aria-label={`${level} heat`}>
      {Array.from({ length: level }, (_, index) => (
        <Flame key={index} className="size-3.5" aria-hidden />
      ))}
    </span>
  );
}

export function OrderApp() {
  const lines = useOrder((state) => state.lines);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<CategoryId>("popular");
  const [itemId, setItemId] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [receipt, setReceipt] = useState<{
    number: string;
    phone: string;
    fulfillment: Fulfillment;
    address: string;
    total: number;
  } | null>(null);
  const lock = useRef(false);

  useEffect(() => {
    let on = true;
    void Promise.resolve(useOrder.persist.rehydrate()).then(() => {
      if (on) setReady(true);
    });
    return () => {
      on = false;
    };
  }, []);

  useEffect(() => {
    const sections = categories
      .map((category) => document.getElementById(`sec-${category.id}`))
      .filter((node): node is HTMLElement => Boolean(node));
    const observer = new IntersectionObserver(
      (entries) => {
        if (lock.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id.startsWith("sec-")) {
          setActive(visible.target.id.replace("sec-", "") as CategoryId);
        }
      },
      { rootMargin: "-28% 0px -55% 0px", threshold: [0.15, 0.35, 0.6] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const count = ready ? cartCount(lines) : 0;
  const subtotal = cartSubtotal(lines);
  const item = itemId ? itemById(itemId) : null;

  function jump(id: CategoryId, button: HTMLButtonElement) {
    lock.current = true;
    setActive(id);
    document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    button.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    window.setTimeout(() => {
      lock.current = false;
    }, 700);
  }

  return (
    <div className={count > 0 ? "pb-28" : "pb-8"}>
      <div className="sticky top-0 z-40 flex h-11 items-center overflow-hidden bg-pitch text-paper">
        <div className="ticker flex w-max items-center">
          <LiveCopy />
          <LiveCopy />
        </div>
      </div>

      <section className="relative flex h-80 items-center justify-center overflow-hidden border-b-2 border-ink bg-pitch sm:h-[28rem]">
        <img
          src="/menu/wings-spread.jpg"
          alt="Glazed wings, ranch, and celery"
          className="h-full w-full object-cover object-center"
        />
        <div className="hero-vignette absolute inset-0" />
        <img
          src="/brand/logo.png"
          alt="Palm Beach's Best Wings"
          className="absolute top-3 left-4 h-16 w-auto sm:h-20"
        />
        <div className="absolute inset-x-0 bottom-0 px-4 pb-5 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <h1 className="font-display text-5xl leading-none font-semibold text-paper uppercase sm:text-7xl">
              <span className="block">Palm Beach's</span>
              <span className="block">Best Wings</span>
            </h1>
            <p className="mt-2 text-base text-cream sm:text-lg">Crispy. Saucy. Made to order.</p>
          </div>
        </div>
      </section>

      <nav className="sticky top-11 z-30 border-b-2 border-ink bg-cream" aria-label="Menu categories">
        <div className="no-scrollbar mx-auto flex max-w-5xl gap-2 overflow-x-auto px-3 py-3">
          {categories.map((category) => {
            const Icon = categoryIcon[category.id];
            const on = active === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={(event) => jump(category.id, event.currentTarget)}
                className={`flex h-11 shrink-0 items-center gap-2 border-2 px-4 font-display text-sm tracking-wide uppercase ${
                  on ? "border-pitch bg-pitch text-paper" : "border-ink bg-paper text-ink"
                }`}
                aria-current={on ? "true" : undefined}
              >
                <Icon className="size-4" aria-hidden />
                {category.label}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 pt-6">
        {categories.map((category) => (
          <section key={category.id} id={`sec-${category.id}`} className="menu-section pb-8">
            <h2 className="font-display text-3xl leading-none font-semibold uppercase">
              {category.label}
            </h2>
            {category.blurb && <p className="mt-2 max-w-xl text-sm text-muted">{category.blurb}</p>}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {items
                .filter((entry) => entry.category === category.id)
                .map((entry) => (
                  <MenuCard key={entry.id} item={entry} onOpen={() => setItemId(entry.id)} />
                ))}
            </div>
          </section>
        ))}
      </main>

      <footer className="bg-pitch px-4 py-10 text-paper">
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <img src="/brand/logo.png" alt="" className="h-16 w-auto" />
          <p className="mt-3 font-display text-xl tracking-wide uppercase">4423 Cherry Rd</p>
          <p className="mt-1 text-sm text-cream">West Palm Beach, FL 33409</p>
          <p className="mt-1 text-sm text-cream">Open until 11 PM · Wings tossed when you order</p>
        </div>
      </footer>

      {count > 0 && (
        <div className="cart-dock cart-in fixed inset-x-0 bottom-0 z-40 px-3 pt-3">
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="pop-press mx-auto flex h-14 w-full max-w-5xl items-center gap-3 border-2 border-ink bg-flame px-3 text-ink shadow-pop"
          >
            <span className="grid size-9 shrink-0 place-items-center bg-pitch font-display text-lg text-paper">
              {count}
            </span>
            <span className="flex-1 text-left font-display text-lg tracking-wide uppercase">
              View Order & Checkout
            </span>
            <span className="font-display text-lg">{money(subtotal)}</span>
          </button>
        </div>
      )}

      {item && (
        <ItemSheet
          item={item}
          onClose={() => setItemId(null)}
          onAdded={() => setItemId(null)}
        />
      )}
      {checkoutOpen && (
        <CheckoutSheet
          onClose={() => setCheckoutOpen(false)}
          onPlaced={(next) => {
            setCheckoutOpen(false);
            setReceipt(next);
          }}
        />
      )}
      {receipt && <ReceiptSheet receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}

function LiveCopy() {
  return (
    <p className="flex shrink-0 items-center pr-10 text-xs font-medium tracking-wide whitespace-nowrap">
      <span className="live-dot mr-2 inline-block size-2 rounded-full bg-live" aria-hidden />
      {LIVE}
    </p>
  );
}

function MenuCard({ item, onOpen }: { item: MenuItem; onOpen: () => void }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-card border-2 border-ink bg-paper shadow-pop">
      <button type="button" onClick={onOpen} className="relative block text-left">
        {item.image ? (
          <img
            src={item.image}
            alt=""
            className="aspect-[4/3] w-full object-cover object-center"
          />
        ) : (
          <div className="flex h-48 flex-col justify-end bg-pitch p-4">
            <Citrus className="size-8 text-gold" aria-hidden />
            <p className="mt-3 font-display text-4xl leading-none text-paper uppercase">{item.name}</p>
          </div>
        )}
        {item.badge && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-gold px-2 py-1 font-display text-xs tracking-wide text-ink uppercase">
            <Flame className="size-3.5" aria-hidden />
            {item.badge}
          </span>
        )}
        <span className="sr-only">Customize {item.name}</span>
      </button>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="font-display text-2xl leading-none font-semibold uppercase">{item.name}</h3>
        <p className="text-sm text-muted">{item.description}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <p className="font-display text-xl">{money(item.price)}</p>
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex h-11 items-center gap-1 bg-flame px-4 font-display text-base tracking-wide text-ink uppercase"
          >
            <Plus className="size-4" aria-hidden />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}

function ItemSheet({
  item,
  onClose,
  onAdded,
}: {
  item: MenuItem;
  onClose: () => void;
  onAdded: () => void;
}) {
  const addLine = useOrder((state) => state.addLine);
  const [flavorIds, setFlavorIds] = useState<string[]>([flavors[0].id]);
  const [drinkId, setDrinkId] = useState(lemonadeFlavors[0].id);
  const [picked, setPicked] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFlavorIds([flavors[0].id]);
    setDrinkId(lemonadeFlavors[0].id);
    setPicked([]);
    setQty(1);
    bodyRef.current?.scrollTo(0, 0);
  }, [item.id]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const needsWing = item.pick === "wing";
  const needsDrink = item.pick === "lemonade" || picked.includes("combo");
  const options = addonsFor(item);
  const flavorCap = wingFlavorCap(item);
  const pickedFlavors = flavors.filter((entry) => flavorIds.includes(entry.id));
  const drink = lemonadeFlavors.find((entry) => entry.id === drinkId) ?? lemonadeFlavors[0];
  const chosen = options.filter((addon) => picked.includes(addon.id));
  const unit = item.price + chosen.reduce((sum, addon) => sum + addon.price, 0);
  const total = unit * qty;

  function toggle(id: string) {
    setPicked((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id],
    );
  }

  function toggleFlavor(id: string) {
    setFlavorIds((current) => {
      if (current.includes(id)) {
        return current.length === 1 ? current : current.filter((entry) => entry !== id);
      }
      if (flavorCap === 1) return [id];
      if (current.length >= flavorCap) return current;
      return [...current, id];
    });
  }

  function add() {
    const bits: string[] = [];
    if (needsWing) bits.push(pickedFlavors.map((entry) => entry.name).join(" + "));
    if (needsDrink) bits.push(`${drink.name} lemonade`);
    if (item.includesFries) bits.push("Fries");
    const line: CartLine = {
      lineId: crypto.randomUUID(),
      itemId: item.id,
      name: item.name,
      image: item.image,
      qty,
      basePrice: item.price,
      detail: bits.join(" · "),
      addons: chosen.map((addon) => ({ id: addon.id, name: addon.name, price: addon.price })),
    };
    addLine(line);
    onAdded();
  }

  return (
    <Sheet titleId="item-title" onClose={onClose} label={item.name}>
      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="relative bg-pitch">
          {item.image ? (
            <img src={item.image} alt="" className="aspect-[4/3] w-full object-cover object-center" />
          ) : (
            <div className="flex h-40 items-end bg-pitch p-4">
              <p className="font-display text-3xl text-paper uppercase">{item.name}</p>
            </div>
          )}
        </div>
        <div className="px-4 pt-4 pb-4">
          <h2 id="item-title" className="font-display text-4xl leading-none uppercase">
            {item.name}
          </h2>
          <p className="mt-2 text-sm text-muted">{item.description}</p>
          {item.includesFries && (
            <p className="mt-2 text-sm font-medium">Fries are already in this.</p>
          )}

          {needsWing && (
            <Picker label={flavorCap === 1 ? "Wing flavor" : `Wing flavors · up to ${flavorCap}`}>
              <div className="grid grid-cols-2 gap-2">
                {flavors.map((entry) => (
                  <Choice
                    key={entry.id}
                    pressed={flavorIds.includes(entry.id)}
                    onClick={() => toggleFlavor(entry.id)}
                  >
                    <span className="font-display text-base leading-none uppercase">{entry.name}</span>
                    <span className="mt-1 text-xs">
                      <Spice level={entry.spice} onDark={flavorIds.includes(entry.id)} />
                    </span>
                  </Choice>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">HHG is hot honey garlic.</p>
            </Picker>
          )}

          {needsDrink && (
            <Picker label="Lemonade flavor">
              <div className="grid grid-cols-2 gap-2">
                {lemonadeFlavors.map((entry) => (
                  <Choice key={entry.id} pressed={drinkId === entry.id} onClick={() => setDrinkId(entry.id)}>
                    <span className="font-display text-base leading-none uppercase">{entry.name}</span>
                  </Choice>
                ))}
              </div>
            </Picker>
          )}

          {options.length > 0 && (
            <Picker label="Add-ons">
              <div className="grid gap-2">
                {options.map((addon) => (
                  <AddonRow
                    key={addon.id}
                    addon={addon}
                    on={picked.includes(addon.id)}
                    onToggle={() => toggle(addon.id)}
                  />
                ))}
              </div>
            </Picker>
          )}

          <div className="mt-5 flex items-center justify-between">
            <p className="font-display text-sm tracking-wide uppercase">Quantity</p>
            <Qty value={qty} onChange={setQty} />
          </div>
        </div>
      </div>
      <div className="border-t-2 border-ink p-4">
        <button
          type="button"
          onClick={add}
          className="h-14 w-full bg-flame font-display text-xl tracking-wide text-ink uppercase"
        >
          Add to Order — {money(total)}
        </button>
      </div>
    </Sheet>
  );
}

function CheckoutSheet({
  onClose,
  onPlaced,
}: {
  onClose: () => void;
  onPlaced: (receipt: {
    number: string;
    phone: string;
    fulfillment: Fulfillment;
    address: string;
    total: number;
  }) => void;
}) {
  const lines = useOrder((state) => state.lines);
  const fulfillment = useOrder((state) => state.fulfillment);
  const pay = useOrder((state) => state.pay);
  const setFulfillment = useOrder((state) => state.setFulfillment);
  const setPay = useOrder((state) => state.setPay);
  const setQty = useOrder((state) => state.setQty);
  const remove = useOrder((state) => state.remove);
  const clear = useOrder((state) => state.clear);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const subtotal = cartSubtotal(lines);
  const total = subtotal;

  function place() {
    if (lines.length === 0) {
      setError("Basket's empty.");
      return;
    }
    if (digits(phone).length !== 10) {
      setError("Drop a mobile number so we can text you when it's up.");
      return;
    }
    if (fulfillment === "delivery" && address.trim().length < 6) {
      setError("Where should we pull up? Add a street.");
      return;
    }
    const number = `PB-${String(Date.now()).slice(-4)}`;
    clear();
    onPlaced({ number, phone, fulfillment, address: address.trim(), total });
  }

  return (
    <Sheet titleId="checkout-title" onClose={onClose} label="Checkout">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-4">
        <h2 id="checkout-title" className="font-display text-4xl leading-none uppercase">
          Your Order
        </h2>
        <ul className="mt-4 divide-y-2 divide-ink border-2 border-ink">
          {lines.map((line) => (
            <li key={line.lineId} className="flex gap-3 bg-paper p-3">
              {line.image ? (
                <img src={line.image} alt="" className="size-16 shrink-0 object-cover" />
              ) : (
                <span className="grid size-16 shrink-0 place-items-center bg-pitch text-gold">
                  <Citrus className="size-6" aria-hidden />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-display text-lg leading-none uppercase">{line.name}</p>
                  <button
                    type="button"
                    onClick={() => remove(line.lineId)}
                    className="grid size-8 shrink-0 place-items-center"
                    aria-label={`Remove ${line.name}`}
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <p className="mt-1 text-xs text-muted">{line.detail}</p>
                {line.addons.length > 0 && (
                  <p className="text-xs text-muted">{line.addons.map((addon) => addon.name).join(" · ")}</p>
                )}
                <div className="mt-2 flex items-center justify-between">
                  <Qty value={line.qty} onChange={(next) => setQty(line.lineId, next)} />
                  <p className="font-display">{money(lineTotal(line))}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-3 flex items-center justify-between text-sm">
          <span>Total</span>
          <span className="font-display">{money(total)}</span>
        </div>

        <Picker label="Pay">
          <div className="grid grid-cols-2 gap-2">
            <PayTile label="Apple Pay" icon={Smartphone} pressed={pay === "apple"} onClick={() => setPay("apple")} />
            <PayTile label="Zelle" icon={Wallet} pressed={pay === "zelle"} onClick={() => setPay("zelle")} />
            <PayTile label="Cash App" icon={Smartphone} pressed={pay === "cashapp"} onClick={() => setPay("cashapp")} />
            <PayTile
              label="Cash"
              hint="Preferred"
              icon={Banknote}
              pressed={pay === "cash"}
              onClick={() => setPay("cash")}
            />
          </div>
          <p className="mt-2 text-xs text-muted">Cash preferred at the window. No account.</p>
        </Picker>

        <Picker label="Pickup or delivery">
          <div className="grid grid-cols-2 gap-2">
            <FulfillmentTile
              label="Truck Pickup"
              icon={Store}
              pressed={fulfillment === "pickup"}
              onClick={() => setFulfillment("pickup")}
            />
            <FulfillmentTile
              label="Local Delivery"
              icon={Truck}
              pressed={fulfillment === "delivery"}
              onClick={() => setFulfillment("delivery")}
            />
          </div>
          {fulfillment === "delivery" && (
            <label className="mt-2 block">
              <span className="sr-only">Delivery address</span>
              <input
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Street, West Palm"
                autoComplete="street-address"
                className="h-12 w-full border-2 border-ink bg-cream px-3 text-base text-ink"
              />
            </label>
          )}
          <p className="mt-2 text-xs text-muted">
            {fulfillment === "pickup"
              ? "Grab it at the truck. 4423 Cherry Rd, West Palm Beach. Est. 12–15 min."
              : "Nearby drop. We'll text to confirm. No fee added here."}
          </p>
        </Picker>

        <Picker label="Text me when it's ready">
          <label className="block">
            <span className="sr-only">Mobile number</span>
            <input
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(formatPhone(event.target.value))}
              placeholder="(561) 555-0199"
              className="h-12 w-full border-2 border-ink bg-cream px-3 text-lg text-ink"
            />
          </label>
          <p className="mt-2 text-xs text-muted">No account. Just a text when the basket's up.</p>
        </Picker>
        {error && <p className="mt-3 text-sm font-medium text-flame">{error}</p>}
      </div>
      <div className="border-t-2 border-ink p-4">
        <button
          type="button"
          onClick={place}
          className="h-14 w-full bg-flame font-display text-xl tracking-wide text-ink uppercase"
        >
          Place Order — {money(total)}
        </button>
      </div>
    </Sheet>
  );
}

function ReceiptSheet({
  receipt,
  onClose,
}: {
  receipt: {
    number: string;
    phone: string;
    fulfillment: Fulfillment;
    address: string;
    total: number;
  };
  onClose: () => void;
}) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <Sheet titleId="receipt-title" onClose={onClose} label="Order confirmed">
      <div className="flex flex-1 flex-col items-center px-6 py-8 text-center">
        <span className="grid size-16 place-items-center border-2 border-ink bg-gold">
          <Check className="size-8" aria-hidden />
        </span>
        <p className="mt-4 font-display text-sm tracking-widest text-muted uppercase">Order in</p>
        <h2 id="receipt-title" className="mt-1 font-display text-6xl leading-none uppercase">
          {receipt.number}
        </h2>
        <p className="mt-3 max-w-xs text-base">
          We'll text {receipt.phone} when it's ready. Show this at the window.
        </p>
        <p className="mt-4 font-display text-lg uppercase">
          {receipt.fulfillment === "pickup" ? "Truck pickup · 4423 Cherry Rd" : receipt.address}
        </p>
        <p className="mt-1 text-sm text-muted">Total {money(receipt.total)} · ready in 12–15 min</p>
      </div>
      <div className="border-t-2 border-ink p-4">
        <button
          type="button"
          onClick={onClose}
          className="h-14 w-full bg-flame font-display text-xl tracking-wide text-ink uppercase"
        >
          Back to the menu
        </button>
      </div>
    </Sheet>
  );
}

function Sheet({
  children,
  onClose,
  label,
  titleId,
}: {
  children: ReactNode;
  onClose: () => void;
  label: string;
  titleId: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button type="button" className="backdrop-in absolute inset-0 bg-pitch/70" aria-label="Close" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="sheet-in sheet-panel relative z-10 flex w-full max-w-lg flex-col rounded-t-3xl border-2 border-ink bg-paper"
      >
        <div className="flex items-center justify-center pt-3">
          <span className="h-1.5 w-12 rounded-full bg-ink" />
        </div>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 grid size-11 place-items-center border-2 border-ink bg-paper"
          aria-label={`Close ${label}`}
        >
          <X className="size-5" />
        </button>
        {children}
      </div>
    </div>
  );
}

function Picker({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2 font-display text-sm tracking-widest uppercase">{label}</legend>
      {children}
    </fieldset>
  );
}

function Choice({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex min-h-14 flex-col items-start justify-center border-2 px-3 py-2 text-left ${
        pressed ? "border-pitch bg-pitch text-paper" : "border-ink bg-paper text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function AddonRow({ addon, on, onToggle }: { addon: Addon; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={`flex min-h-14 items-center justify-between gap-3 border-2 border-ink px-3 text-left ${
        on ? "bg-gold" : "bg-cream"
      }`}
    >
      <span>
        <span className="block font-display text-base leading-none uppercase">{addon.name}</span>
        <span className="mt-1 block text-xs text-muted">{addon.detail}</span>
      </span>
      <span className="font-display text-base">+{money(addon.price)}</span>
    </button>
  );
}

function Qty({ value, onChange }: { value: number; onChange: (next: number) => void }) {
  return (
    <div className="inline-flex items-center border-2 border-ink">
      <button
        type="button"
        className="grid size-10 place-items-center"
        onClick={() => onChange(value - 1)}
        aria-label="Decrease quantity"
      >
        <Minus className="size-4" />
      </button>
      <span className="grid w-8 place-items-center font-display text-lg">{value}</span>
      <button
        type="button"
        className="grid size-10 place-items-center"
        onClick={() => onChange(Math.min(20, value + 1))}
        aria-label="Increase quantity"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}

function PayTile({
  label,
  hint,
  icon: Icon,
  pressed,
  onClick,
}: {
  label: string;
  hint?: string;
  icon: typeof Smartphone;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex min-h-16 flex-col items-center justify-center gap-1 border-2 px-1 text-center ${
        pressed ? "border-pitch bg-pitch text-paper" : "border-ink bg-paper text-ink"
      }`}
    >
      <Icon className="size-4" aria-hidden />
      <span className="font-display text-sm leading-none tracking-wide uppercase">{label}</span>
      {hint && (
        <span className={`text-xs ${pressed ? "text-gold" : "text-muted"}`}>{hint}</span>
      )}
    </button>
  );
}

function FulfillmentTile({
  label,
  icon: Icon,
  pressed,
  onClick,
}: {
  label: string;
  icon: typeof Store;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex min-h-14 items-center justify-center gap-2 border-2 px-2 ${
        pressed ? "border-pitch bg-pitch text-paper" : "border-ink bg-paper text-ink"
      }`}
    >
      <Icon className="size-4" aria-hidden />
      <span className="font-display text-sm tracking-wide uppercase">{label}</span>
    </button>
  );
}


import { branches } from "@/lib/brand";
import Logo from "@/components/ui/Logo";

export default function Footer() {
  return (
    <footer className="bg-ink px-6 pt-24 pb-10 md:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-12 md:flex-row md:items-end">
          <div>
            <Logo variant="light" alt="AM AHA" sizes="(max-width:768px) 70vw, 420px" className="w-[min(70vw,420px)]" />
            <p className="kicker mt-6 text-cream/60">Telugu Kitchen &amp; Bar · The Sound Of Food</p>
          </div>
          <div className="grid grid-cols-2 gap-10 text-sm text-cream/60">
            <div className="space-y-2">
              <p className="kicker text-mustard">Instagram</p>
              <a className="block hover:text-cream" href="https://www.instagram.com/am.aha.kitchenandbar/" target="_blank" rel="noopener noreferrer">@am.aha.kitchenandbar</a>
              <a className="block hover:text-cream" href="https://www.instagram.com/am.aha_miyapur/" target="_blank" rel="noopener noreferrer">@am.aha_miyapur</a>
            </div>
            <div className="space-y-2">
              <p className="kicker text-mustard">Call</p>
              {branches.map((b) => (
                <a key={b.name} className="block hover:text-cream" href={`tel:${b.phone.replace(/\s/g, "")}`}>
                  {b.name} · {b.phone}
                </a>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-20 text-xs text-cream/35">© 2026 AM AHA · Hyderabad</p>
      </div>
    </footer>
  );
}

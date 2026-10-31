import Link from "next/link";
import { Check } from "lucide-react";

export default function IntroSection() {
  return (
    <section className="bg-[#F6F4EC] text-[#564C3E]">
      {/* Simple Centered Statement (Authentic SSG Coffee Style) */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 text-center">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#8E9C57] block mb-3">
          KELOMPOK PETANI KOPI MERAPI BUMI HANDAYANI &bull; BALERANTE
        </span>
        <h2 className="font-heading font-black text-2xl sm:text-4xl text-[#564C3E] uppercase tracking-[0.06em] leading-tight">
          Kami Berfokus pada Kedua Ujung Spektrum Kopi.
        </h2>
        <div className="w-16 h-[3px] bg-[#AC8B82] mx-auto my-6" />
        <p className="text-sm sm:text-base text-[#564C3E]/85 leading-relaxed">
          Dari kebun vulkanik lereng Gunung Merapi &amp; perbukitan Bumi
          Handayani hingga meja seduh Anda — dipetik merah 100% dan disangrai
          dengan presisi.
        </p>
      </div>

      {/* SSG 3-Column Full-Bleed Visual Image Bar (Clickable Shortcuts) */}
      <div className="grid grid-cols-1 md:grid-cols-3 border-y-2 border-[#B4AD78]">
        {[
          {
            title: "SINGLE ORIGIN MERAPI",
            subtitle: "Eksplorasi Katalog Kopi",
            image: "/hero.jpg",
            href: "/products",
            badgeColor: "bg-[#8E9C57] border-[#F6F4EC]",
          },
          {
            title: "PROSES & CERITA KOPI",
            subtitle: "Kisah Kelompok Tani Balerante",
            image: "/intro.jpg",
            href: "/cerita",
            badgeColor: "bg-[#AC8B82] border-[#F6F4EC]",
          },
          {
            title: "PETA SEBARAN KEBUN",
            subtitle: "Lacak Jejak Kebun & Petani",
            image:
              "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80",
            href: "/peta",
            badgeColor: "bg-[#564C3E] border-[#B4AD78]",
          },
        ].map((bar, idx) => (
          <Link
            key={idx}
            href={bar.href}
            className="relative h-80 sm:h-96 overflow-hidden group border-b md:border-b-0 md:border-r border-[#B4AD78] last:border-r-0 block"
          >
            <img
              src={bar.image}
              alt={bar.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-[#564C3E]/65 group-hover:bg-[#564C3E]/45 transition-colors duration-300 flex flex-col items-center justify-center p-6 text-center">
              <div
                className={`w-11 h-11 rounded-full border-2 ${bar.badgeColor} text-white flex items-center justify-center mb-4 shadow-md`}
              >
                <Check className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h3 className="font-heading font-black text-lg sm:text-xl text-[#F6F4EC] uppercase tracking-[0.16em]">
                {bar.title}
              </h3>
              <span className="text-xs text-[#B4AD78] uppercase tracking-[0.18em] font-bold mt-2 group-hover:text-white transition-colors">
                {bar.subtitle} &rarr;
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

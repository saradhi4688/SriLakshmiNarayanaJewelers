import Image from "next/image";
import Link from "next/link";
import { TopBar } from "@/frontend/components/layout/TopBar";
import { Navbar } from "@/frontend/components/layout/Navbar";
import { ScrollToTop } from "@/frontend/components/ui/ScrollToTop";
import { StorefrontLiveSync } from "@/frontend/components/realtime/StorefrontLiveSync";
import { pool } from "@/backend/lib/db";
import { ContactLinks } from "@/frontend/components/ui/ContactLinks";

export const dynamic = 'force-dynamic';

async function fetchStorefrontData() {
  const client = await pool.connect();
  try {
    const catsRes = await client.query('SELECT * FROM categories ORDER BY created_at ASC');
    const prodsRes = await client.query('SELECT * FROM products WHERE status != \'archived\' ORDER BY created_at DESC LIMIT 10');
    return {
      categories: catsRes.rows,
      latestProducts: prodsRes.rows
    };
  } finally {
    client.release();
  }
}

export default async function Home() {
  const { categories, latestProducts } = await fetchStorefrontData();

  return (
    <main className="min-h-screen flex flex-col bg-background overflow-x-hidden">
      <StorefrontLiveSync />
      <TopBar />
      <Navbar />

      {/* 1. Hero / Bridal Collection */}
      <section className="relative bg-primary min-h-[400px] md:min-h-[500px] overflow-hidden flex flex-col justify-center">
        {/* Desktop Image (Right Side) */}
        <div className="hidden md:block absolute right-0 top-0 bottom-0 w-[55%] z-0">
          <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-transparent z-10 w-1/3"></div>
          <Image src="/images/editorial/hero_bridal.png" alt="Bridal Collection" fill className="object-cover object-left" />
        </div>
        
        {/* Mobile Background Image */}
        <div className="md:hidden absolute inset-0 z-0">
          <Image src="/images/editorial/hero_bridal.png" alt="Bridal Collection" fill className="object-cover object-top" />
          <div className="absolute inset-0 bg-primary/80 z-10"></div>
        </div>

        {/* Text Content (Left Side) */}
        <div className="relative z-20 w-full md:w-[50%] p-6 py-16 md:p-16 lg:px-24">
          <h3 className="text-accent text-xs md:text-sm tracking-widest font-sans uppercase mb-2 md:mb-4">Bridal Collection</h3>
          <h1 className="text-primary-foreground font-serif text-3xl md:text-4xl lg:text-5xl font-normal leading-tight mb-4 md:mb-6 uppercase drop-shadow-md md:drop-shadow-none">
            Where Every Bride<br />Becomes A<br />Tradition
          </h1>
          <p className="text-primary-foreground/90 font-sans text-sm md:text-base max-w-md mb-6 md:mb-8 drop-shadow-md md:drop-shadow-none">
            Heirloom-inspired gold jewellery, designed to shine through sacred rituals and timeless celebrations.
          </p>
          <Link href="/category/haarams" className="w-max px-4 py-2 md:px-6 md:py-3 border border-accent text-primary-foreground font-sans text-xs md:text-sm font-semibold hover:bg-accent hover:text-primary transition-colors">
            EXPLORE COLLECTION
          </Link>
        </div>
      </section>

      {/* 2. Sacred Collection / Divine Idols */}
      <section className="relative bg-primary min-h-[400px] md:min-h-[500px] overflow-hidden flex flex-col justify-center">
        {/* Desktop Image (Left Side) */}
        <div className="hidden md:block absolute left-0 top-0 bottom-0 w-[55%] z-0">
          <div className="absolute inset-y-0 right-0 bg-gradient-to-l from-primary to-transparent z-10 w-1/3"></div>
          <Image src="/images/editorial/divine_idols.png" alt="Divine Idols" fill className="object-cover object-right" />
        </div>
        
        {/* Mobile Background Image */}
        <div className="md:hidden absolute inset-0 z-0">
          <Image src="/images/editorial/divine_idols.png" alt="Divine Idols" fill className="object-cover object-center" />
          <div className="absolute inset-0 bg-primary/80 z-10"></div>
        </div>

        {/* Text Content (Right Side) */}
        <div className="relative z-20 w-full md:w-[50%] ml-auto p-6 py-16 md:p-16 lg:px-24">
          <h3 className="text-accent text-xs md:text-sm tracking-widest font-sans uppercase mb-2 md:mb-4">Sacred Collection</h3>
          <h2 className="text-primary-foreground font-serif text-3xl md:text-4xl lg:text-5xl font-normal mb-4 md:mb-6 uppercase drop-shadow-md md:drop-shadow-none">
            Divine Idols
          </h2>
          <p className="text-primary-foreground/90 font-sans text-sm md:text-base max-w-md drop-shadow-md md:drop-shadow-none">
            Sacred idols crafted in fine gold and silver, designed to elevate every sacred space.
          </p>
        </div>
      </section>

      {/* 3. Our Collections (DYNAMIC) */}
      <section className="py-12 md:py-20 px-4 bg-primary/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-sm md:text-base font-sans text-secondary font-medium tracking-wide">
              Explore a range of jewellery across categories.
            </h2>
          </div>
          
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8 md:gap-8">
            {categories.map((cat) => {
              const imageMap: Record<string, string> = {
                'haarams': '/assets/cat-haarams.jpg',
                'earrings': '/assets/cat-earrings.jpg',
                'bangles': '/assets/cat-bangles.jpg',
                'kadas': '/assets/cat-kadas.jpg',
                'lockets': '/assets/cat-lockets.jpg',
                'jhumkas': '/assets/cat-jhumkas.jpg',
                'mens-chains': '/assets/cat-mens-chains.jpg',
                'other': '/assets/cat-other.png',
              };
              const imgSrc = imageMap[cat.slug] || '/assets/cat-other.png';
              
              return (
                <Link key={cat.id} href={`/category/${cat.slug}`} className="group flex flex-col items-center gap-3">
                  <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden">
                    <Image src={imgSrc} alt={cat.name} fill className="object-cover p-[2px] rounded-full group-hover:scale-110 transition-transform" />
                  </div>
                  <h4 className="text-secondary font-bold font-sans text-xs md:text-sm text-center">{cat.name}</h4>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. The Latest In Luxury (DYNAMIC) */}
      <section className="relative pt-12 md:pt-20 pb-20 md:pb-40">
        <div className="absolute top-0 w-full h-[60%] flex bg-secondary">
          <div className="flex-1 p-8 md:p-16 lg:pl-32 flex flex-col pt-12 md:pt-auto md:justify-center z-10">
            <h2 className="text-2xl md:text-5xl font-serif text-accent uppercase mb-2 md:mb-4 tracking-wide">The Latest In Luxury</h2>
            <p className="text-secondary-foreground font-sans text-sm md:text-lg">Elegance, Crafted for the Moment</p>
          </div>
          <div className="flex-1 relative hidden md:block">
            <div className="absolute inset-0 bg-gradient-to-r from-secondary to-transparent z-10 w-40"></div>
            <Image src="/images/editorial/latest_luxury_bg.png" alt="Luxury" fill className="object-cover" />
          </div>
        </div>
        
        <div className="relative z-20 max-w-7xl mx-auto pl-4 md:px-4 mt-36 md:mt-32">
          <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-8 snap-x pr-4 md:pr-0">
            {latestProducts.map((prod) => (
              <div key={prod.id} className="shrink-0 w-[140px] md:w-56 snap-center flex flex-col items-center group">
                <Link href={`/product/${prod.id}`} className="w-full aspect-[4/5] relative rounded-xl overflow-hidden shadow-sm hover:shadow-md mb-3 block">
                  {prod.cloudinary_url ? (
                    <Image src={prod.cloudinary_url} alt={prod.title} fill className="object-cover" sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 15vw" />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">No Image</div>
                  )}
                </Link>
                <span className="text-secondary font-sans font-bold text-sm tracking-wide text-center">{prod.title}</span>
                <span className="text-accent font-sans font-bold text-xs">₹{prod.price_inr}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. A Selection of Jewellery Designs */}
      <section className="py-12 md:py-20 bg-background px-4">
        <div className="max-w-[1400px] mx-auto">
          <h3 className="text-center text-secondary font-sans text-sm md:text-lg mb-8 md:mb-12 tracking-wide">
            A selection of jewellery designs across categories
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-auto md:h-[600px]">
            {/* Left large image */}
            <div className="relative rounded-lg overflow-hidden h-[250px] md:h-full group border border-border">
              <Image src="/images/editorial/layered_luxe.png" alt="Layered Luxe" fill className="object-cover" />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
              <div className="absolute top-6 right-6 md:top-10 md:right-10 text-right">
                <h3 className="text-white font-serif text-xl md:text-3xl uppercase tracking-wider mb-1 md:mb-2">Layered Luxe</h3>
                <p className="text-white/90 font-sans text-xs md:text-sm">Stack it. Style it. Own it.</p>
              </div>
            </div>
            
            {/* Right side stacked images */}
            <div className="grid grid-rows-2 gap-4 h-[400px] md:h-full">
              <div className="relative rounded-lg overflow-hidden group border border-border">
                <Image src="/images/editorial/ethnic_glow.png" alt="Ethnic Glow" fill className="object-cover" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                <div className="absolute bottom-6 right-6 md:bottom-8 md:right-8 text-right">
                  <h3 className="text-white font-serif text-xl md:text-3xl uppercase tracking-wider mb-1 md:mb-2">Ethnic Glow</h3>
                  <p className="text-white/90 font-sans text-xs md:text-sm">Tradition with a twist.</p>
                </div>
              </div>
              
              <div className="relative rounded-lg overflow-hidden group border border-border">
                <Image src="/images/editorial/diamond_whisper.png" alt="Diamond Whisper" fill className="object-cover" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                <div className="absolute bottom-6 right-6 md:bottom-8 md:right-8 text-right">
                  <h3 className="text-white font-serif text-xl md:text-3xl uppercase tracking-wider mb-1 md:mb-2">Diamond Whisper</h3>
                  <p className="text-white/90 font-sans text-xs md:text-sm">Delicate shine. Big impression.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Jewels for Every Occasion */}
      <section className="bg-secondary py-16 md:py-24 px-4 text-center">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-accent font-serif text-2xl md:text-4xl uppercase tracking-wide mb-2 md:mb-4">Jewels for Every Occasion</h2>
          <p className="text-secondary-foreground/90 font-sans text-sm md:text-base mb-8 md:mb-16">From weddings to everyday moments, our jewellery shines with you.</p>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4 relative px-1 md:px-12">
            <div className="relative h-full min-h-[300px] md:min-h-0 md:aspect-[3/4] overflow-hidden group row-span-2 rounded-sm md:rounded-none">
              <Image src="/images/editorial/occasions_neck.png" alt="Necklace" fill className="object-cover" />
              <div className="absolute inset-x-4 md:inset-x-8 bottom-4 md:bottom-8 top-auto border border-accent/50 h-[40%] pointer-events-none transition-all group-hover:h-[60%]"></div>
            </div>
            <div className="relative aspect-square md:aspect-[3/4] overflow-hidden group md:-translate-y-8 rounded-sm md:rounded-none">
              <Image src="/images/editorial/occasions_bangle.png" alt="Bangles" fill className="object-cover" />
              <div className="absolute inset-x-4 md:inset-x-8 bottom-4 md:bottom-8 top-auto border border-accent/50 h-[40%] pointer-events-none transition-all group-hover:h-[60%] hidden md:block"></div>
            </div>
            <div className="relative aspect-square md:aspect-[3/4] overflow-hidden group rounded-sm md:rounded-none">
              <Image src="/images/editorial/occasions_earring.png" alt="Earrings" fill className="object-cover" />
              <div className="absolute inset-x-4 md:inset-x-8 bottom-4 md:bottom-8 top-auto border border-accent/50 h-[40%] pointer-events-none transition-all group-hover:h-[60%] hidden md:block"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Floating Icons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50">
        {/* Phone */}
        <a href="tel:+919247138295" className="w-12 h-12 bg-[#0C1E40] text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        </a>
        {/* WhatsApp */}
        <a href="https://wa.me/919247138295?text=Hello%20SLN%20Jewels" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
        </a>
      </div>
      <div className="fixed bottom-6 left-6 z-50"><ScrollToTop /></div>

      {/* Additional showcase images */}
      <section className="py-12 md:py-20 bg-background px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-center text-2xl md:text-4xl font-serif text-primary mb-8">Explore Our Exclusive Pieces</h2>
          <div className="grid grid-cols-2 gap-3 md:gap-8">
            <div className="flex flex-col items-center text-center">
                <Image src="/images/stones_jewelry_enhanced.png" alt="Stones jewelry piece" width={500} height={500} className="object-cover rounded-lg shadow-lg" />
                <p className="mt-3 md:mt-4 text-[10px] md:text-xl text-secondary leading-tight">A dazzling masterpiece adorned with precious stones, crafted to shine in every light.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <Image src="/images/classic_jewelry_enhanced.png" alt="Classic style jewelry piece" width={500} height={500} className="object-cover rounded-lg shadow-lg" />
                <p className="mt-3 md:mt-4 text-[10px] md:text-xl text-secondary leading-tight">Timeless elegance in a classic design, perfect for cherished moments.</p>
              </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050B14] text-white pt-16 pb-8 px-4 md:px-12 font-sans border-t-[3px] border-accent">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 mb-16">
            
            {/* Customer services */}
            <div>
              <h3 className="font-bold text-lg md:text-xl mb-3">Customer services</h3>
              <div className="h-[2px] w-12 bg-gradient-to-r from-[#1A365D] via-[#D4AF37] to-[#D4AF37] mb-6"></div>
              <ul className="space-y-3 text-gray-300 text-sm md:text-base">
                <li><Link href="#" className="hover:text-accent transition-colors">Terms of use</Link></li>
                <li><Link href="#" className="hover:text-accent transition-colors">Scheme Payment</Link></li>
                <li><Link href="#" className="hover:text-accent transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>

            {/* Let us help you */}
            <div>
              <h3 className="font-bold text-lg md:text-xl mb-3">Let us help you</h3>
              <div className="h-[2px] w-12 bg-gradient-to-r from-[#1A365D] via-[#D4AF37] to-[#D4AF37] mb-6"></div>
              <ul className="space-y-3 text-gray-300 text-sm md:text-base">
                <li><Link href="#" className="hover:text-accent transition-colors">FAQ</Link></li>
                <li><Link href="#" className="hover:text-accent transition-colors">Contact Us</Link></li>
                <li><Link href="#" className="hover:text-accent transition-colors">Ring Size Guide</Link></li>
                <li><Link href="#" className="hover:text-accent transition-colors">Bangle Size Guide</Link></li>
              </ul>
            </div>

            {/* Our company & Contact info */}
            <div>
              <h3 className="font-bold text-lg md:text-xl mb-3">Our company</h3>
              <div className="h-[2px] w-12 bg-gradient-to-r from-[#1A365D] via-[#D4AF37] to-[#D4AF37] mb-6"></div>
              <ul className="space-y-3 text-gray-300 text-sm md:text-base mb-6">
                <li><Link href="#" className="hover:text-accent transition-colors">About Us</Link></li>
                <li><Link href="#" className="hover:text-accent transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-accent transition-colors">Store Locator</Link></li>
              </ul>
              
              <div className="flex gap-4 mb-8">
                <Link href="#" className="w-8 h-8 flex items-center justify-center rounded-sm border border-transparent hover:border-accent hover:text-accent transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </Link>
                <Link href="https://www.instagram.com/sln_jwls?igsh=bm85cWg3cjZhNG1l&utm_source=qr" target="_blank" className="w-8 h-8 flex items-center justify-center rounded-sm border border-transparent hover:border-accent hover:text-accent transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                </Link>
                <Link href="#" className="w-8 h-8 flex items-center justify-center rounded-sm border border-transparent hover:border-accent hover:text-accent transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>
                </Link>
                <Link href="#" className="w-8 h-8 flex items-center justify-center rounded-sm border border-transparent hover:border-accent hover:text-accent transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
                </Link>
              </div>

              {/* Direct Contact Info */}
              <ContactLinks />
            </div>

          </div>
          
          <div className="pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
            &copy; {new Date().getFullYear()} SLN Jewels. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}

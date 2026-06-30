import Link from "next/link";
import Image from "next/image";

export function Hero() {
  return (
    <section className="relative w-full h-[60vh] min-h-[500px] flex items-center justify-center overflow-hidden bg-primary">
      {/* Background Pattern / Image Placeholder */}
      <div className="absolute inset-0 z-0 opacity-20">
        <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at center, #D4AF37 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
      </div>
      
      {/* Fallback image if we had a real banner. For now using a rich background with centered text. */}
      {/* <Image src="/images/banner.jpg" alt="Bridal Collection" fill className="object-cover opacity-40" /> */}

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
        <div className="inline-block px-4 py-1 border border-accent rounded-full mb-6">
          <span className="text-accent uppercase tracking-widest text-xs font-bold">100% BIS Hallmark</span>
        </div>
        
        <h1 className="font-serif text-5xl md:text-7xl text-white font-bold mb-6 leading-tight">
          The Grand <span className="text-accent">Bridal</span> Collection
        </h1>
        
        <p className="text-white/90 text-lg md:text-xl mb-10 max-w-2xl font-light">
          Experience the finest craftsmanship with zero wastage on our exclusive bridal temple jewellery collections.
        </p>
        
        <Link 
          href="/collections/bridal"
          className="bg-accent text-primary font-bold uppercase tracking-wider px-8 py-4 rounded-sm hover:bg-white transition-colors duration-300 shadow-lg"
        >
          Explore Collection
        </Link>
      </div>
      
      {/* Decorative Gold Border at the bottom */}
      <div className="absolute bottom-0 w-full h-2 bg-gradient-to-r from-accent/20 via-accent to-accent/20"></div>
    </section>
  );
}

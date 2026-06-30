import Link from "next/link";
import Image from "next/image";

const categories = [
  { name: "Haarams", image: "/images/sln jwls/haram/IMG_4027.JPG", href: "/category/haarams" },
  { name: "Bangles", image: "/images/sln jwls/bangles/PHOTO-2026-04-28-18-09-52.jpg", href: "/category/bangles" },
  { name: "Earrings", image: "/images/sln jwls/earrings/IMG_4822.jpg", href: "/category/earrings" },
  { name: "Kadas", image: "/images/sln jwls/kadas/PHOTO-2026-06-19-16-18-48.jpg", href: "/category/kadas" },
  { name: "Lockets", image: "/images/sln jwls/lockets/PHOTO-2026-04-28-18-09-55.jpg", href: "/category/lockets" },
  { name: "Mens Chains", image: "/images/sln jwls/mens chains/PHOTO-2026-04-29-16-21-47.jpg", href: "/category/mens-chains" },
];

export function CategoryRow() {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <h2 className="text-3xl font-serif text-center font-bold text-foreground mb-10">
          Shop by Category
        </h2>
        
        <div className="flex overflow-x-auto pb-6 hide-scrollbar gap-6 snap-x justify-start md:justify-center">
          {categories.map((category) => (
            <Link 
              key={category.name} 
              href={category.href}
              className="flex flex-col items-center gap-4 snap-center group min-w-[120px]"
            >
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-2 border-border group-hover:border-accent transition-colors duration-300 p-1 bg-white shadow-sm">
                <div className="relative w-full h-full rounded-full overflow-hidden bg-muted">
                  <Image 
                    src={category.image} 
                    alt={category.name} 
                    fill 
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
              </div>
              <span className="font-medium text-foreground group-hover:text-primary transition-colors text-center uppercase tracking-wider text-sm">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

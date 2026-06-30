import { TopBar } from "@/frontend/components/layout/TopBar";
import { Navbar } from "@/frontend/components/layout/Navbar";
import { sql } from "@/backend/lib/db";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductImageGallery } from "@/frontend/components/ui/ProductImageGallery";
import { ProductActions } from "@/frontend/components/ui/ProductActions";

export const dynamic = 'force-dynamic';

type Product = {
  id: string;
  title: string;
  category: string;
  weight_grams: string;
  va_percentage: string;
  price_inr: string;
  cloudinary_url: string | null;
};

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  
  // Fetch specific product from Neon DB
  const products = await sql`
    SELECT * FROM products 
    WHERE id = ${resolvedParams.id}
    LIMIT 1
  ` as Product[];
  
  const product = products[0];

  if (!product) {
    notFound();
  }

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(product.price_inr));

  return (
    <main className="min-h-screen flex flex-col bg-background">
      <TopBar />
      <Navbar />
      
      <div className="flex-1 py-12 px-4 max-w-7xl mx-auto w-full">
        <div className="mb-6">
          <Link href="/" className="text-muted-foreground hover:text-primary transition-colors text-sm flex items-center gap-2">
            &larr; Back to Home
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white p-6 md:p-12 rounded-lg border border-border shadow-sm">
          {/* Interactive Image Gallery */}
          <ProductImageGallery 
            imageUrl={product.cloudinary_url || ''} 
            title={product.title} 
          />

          {/* Product Details */}
          <div className="flex flex-col justify-center">
            <div className="inline-block px-3 py-1 bg-accent/20 text-primary text-xs font-bold uppercase tracking-wider rounded-full w-fit mb-4 border border-accent/30">
              {product.category}
            </div>
            
            <h1 className="text-4xl font-serif font-bold text-foreground mb-4">
              {product.title}
            </h1>
            
            <div className="w-16 h-1 bg-accent mb-6"></div>
            
            <div className="text-3xl font-sans font-bold text-foreground mb-6">
              {formattedPrice}
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-muted-foreground font-medium">Weight</span>
                <span className="font-bold">Net Wt: {product.weight_grams} gms</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-muted-foreground font-medium">Value Addition (VA)</span>
                <span className="font-bold text-primary">VA: {product.va_percentage}%</span>
              </div>
            </div>

            <ProductActions productId={product.id.toString()} />

            <a 
              href={`https://wa.me/919247138295?text=${encodeURIComponent(`Hello SLN Jewels, I would like to enquire about the product: ${product.title} (ID: ${product.id}).\n\nImage: ${product.cloudinary_url}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center justify-center gap-2 w-full py-4 bg-[#25D366] text-white font-bold uppercase tracking-wider rounded-sm hover:bg-[#1DA851] transition-colors duration-300 shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
              Enquire About This Product
            </a>
          </div>
        </div>
      </div>
      
      <footer className="bg-primary text-white py-8 text-center border-t-4 border-accent mt-auto">
        <div className="max-w-7xl mx-auto px-4">
          <p className="font-serif text-2xl mb-2 text-accent">SLN JEWELS</p>
          <p className="text-sm opacity-80">© 2026 SLN Jewels. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}

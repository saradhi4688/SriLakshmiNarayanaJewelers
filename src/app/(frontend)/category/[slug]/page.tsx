import { TopBar } from "@/frontend/components/layout/TopBar";
import { Navbar } from "@/frontend/components/layout/Navbar";
import { ProductCard } from "@/frontend/components/ui/ProductCard";
import { pool } from "@/backend/lib/db";

export const dynamic = 'force-dynamic';

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  
  const client = await pool.connect();
  try {
    // Look up the category by slug
    const catRes = await client.query('SELECT * FROM categories WHERE slug = $1', [slug]);
    const category = catRes.rows[0];

    if (!category) {
      return (
        <main className="min-h-screen flex flex-col bg-background">
          <TopBar />
          <Navbar />
          <div className="flex-1 py-12 px-4 max-w-7xl mx-auto w-full text-center">
            <h1 className="text-4xl font-serif font-bold text-primary mb-4">Category Not Found</h1>
            <p className="text-muted-foreground font-sans">We could not find the category "{slug}".</p>
          </div>
        </main>
      );
    }

    // Fetch products belonging to this category
    const prodsRes = await client.query(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      JOIN categories c ON p.category_id = c.id
      WHERE p.category_id = $1 AND p.status != 'archived'
      ORDER BY p.created_at DESC
    `, [category.id]);

    const products = prodsRes.rows;

    return (
      <main className="min-h-screen flex flex-col bg-background">
        <TopBar />
        <Navbar />
        
        <div className="flex-1 py-12 px-4 max-w-7xl mx-auto w-full">
          <h1 className="text-4xl font-serif font-bold text-primary mb-2 capitalize">
            {category.name}
          </h1>
          <div className="w-24 h-1 bg-accent mb-10"></div>
          
          {products.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8">
              {products.map((product) => {
                const mappedProduct = {
                  id: product.id,
                  title: product.title,
                  category: product.category_name,
                  weight: `Net Wt: ${product.weight_grams} gms`,
                  va: `VA: ${product.va_percentage}%`,
                  price: Number(product.price_inr),
                  image: product.cloudinary_url
                };
                
                return <ProductCard key={product.id} product={mappedProduct} />;
              })}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-xl text-muted-foreground font-serif">
                No products available in this category yet.
              </p>
            </div>
          )}
        </div>

        <footer className="bg-primary text-white py-8 text-center border-t-4 border-accent mt-auto">
          <div className="max-w-7xl mx-auto px-4">
            <p className="font-serif text-2xl mb-2 text-accent">SLN JEWELS</p>
            <p className="text-sm opacity-80">© 2026 SLN Jewels. All rights reserved.</p>
          </div>
        </footer>
      </main>
    );
  } finally {
    client.release();
  }
}

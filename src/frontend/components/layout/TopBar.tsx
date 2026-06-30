import { getLiveRates } from "@/frontend/lib/rates";

export async function TopBar() {
  const rates = await getLiveRates();
  
  const formatter = new Intl.NumberFormat('en-IN');

  return (
    <div className="bg-primary text-primary-foreground py-2 px-4 text-sm font-medium">
      <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
        <div className="flex gap-4 items-center overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 hide-scrollbar whitespace-nowrap">
          <div className="flex items-center gap-1">
            <span className="text-accent font-bold">Visakhapatnam 22K Gold:</span> 
            <span>₹{formatter.format(rates.gold22k)}/g</span>
          </div>
          <div className="hidden sm:block w-px h-4 bg-white/20"></div>
          <div className="flex items-center gap-1">
            <span className="text-accent font-bold">Silver:</span> 
            <span>₹{formatter.format(rates.silver)}/g</span>
          </div>
          <div className="hidden sm:block w-px h-4 bg-white/20"></div>
          <div className="flex items-center gap-1">
            <span className="text-accent font-bold">Platinum:</span> 
            <span>₹{formatter.format(rates.platinum)}/g</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="hidden sm:block w-px h-4 bg-white/20 ml-2 mr-2"></div>
          <a href="/login" className="text-xs opacity-80 hover:opacity-100 hover:text-accent transition-colors">
            Staff Login
          </a>
        </div>
      </div>
    </div>
  );
}

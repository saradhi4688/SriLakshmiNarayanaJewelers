"use client";

export function ScrollToTop() {
  return (
    <button 
      onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} 
      className="w-10 h-10 bg-[#002366] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-opacity-90"
      aria-label="Scroll to top"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
    </button>
  );
}

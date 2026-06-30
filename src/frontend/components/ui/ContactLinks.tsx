"use client";

import { Phone, Mail } from "lucide-react";
import { useState } from "react";

export function ContactLinks() {
  const [copied, setCopied] = useState(false);

  const handlePhoneClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Attempt to copy to clipboard for desktop users or those who prefer pasting
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText("+91 9247138295").then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <div className="space-y-2 text-sm text-gray-400">
      <a 
        href="tel:+919247138295" 
        onClick={handlePhoneClick}
        className="flex items-center gap-2 hover:text-accent transition-colors w-max relative group"
        title="Click to call or copy number"
      >
        <Phone className="w-4 h-4 text-accent" />
        <span>+91 9247138295</span>
        {copied && (
          <span className="absolute -top-8 left-0 bg-accent text-primary text-xs px-2 py-1 rounded shadow-md">
            Copied!
          </span>
        )}
      </a>
      <a 
        href="mailto:trishulsilverjewellery@gmail.com" 
        className="flex items-center gap-2 hover:text-accent transition-colors w-max"
      >
        <Mail className="w-4 h-4 text-accent" />
        <span>trishulsilverjewellery@gmail.com</span>
      </a>
    </div>
  );
}

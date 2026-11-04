import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-8 border-t border-gray-200/60 py-5 text-xs text-gray-500 font-normal">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 max-w-[1600px] mx-auto px-1">
        <div>
          <p>Copyright © 2025 Peterdraw. All rights reserved.</p>
        </div>
        <div className="flex items-center gap-5 text-gray-500 font-medium">
          <Link href="#" className="hover:text-teal-600 transition-colors">
            Privacy Policy
          </Link>
          <Link href="#" className="hover:text-teal-600 transition-colors">
            Term and conditions
          </Link>
          <Link href="#" className="hover:text-teal-600 transition-colors">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}

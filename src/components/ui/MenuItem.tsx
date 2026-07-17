import React from "react";
import { Link } from "@/components/ui/link";

const MenuItem = ({ href, children }: { href: string; children: React.ReactNode }) => {
  return (
    <Link href={href} className="block px-4 py-2 text-sm hover:bg-zinc-100">
      {children}
    </Link>
  );
};

export default MenuItem;
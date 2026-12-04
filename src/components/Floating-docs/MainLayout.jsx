import { useMemo } from "react";
import { CheckCheck, ClipboardList, Package, ShoppingCart, Users } from "lucide-react";

export function useDockItems(user) {
  return useMemo(() => {
    const items = [
      { title: "Teams", href: "/teams", icon: <Users className="w-5 h-5" strokeWidth={1.9} /> },
      { title: "My Borrows", href: "/borrow", icon: <ShoppingCart className="w-5 h-5" strokeWidth={1.9} /> },
      { title: "Inventory", href: "/inventory", icon: <Package className="w-5 h-5" strokeWidth={1.9} /> },
    ];
    if (user?.role === "admin") {
      items.push(
        { title: "Product Listing", href: "/admin/products", icon: <ClipboardList className="w-5 h-5" strokeWidth={1.9} /> },
        { title: "Borrow Approvals", href: "/borrow-approval", icon: <CheckCheck className="w-5 h-5" strokeWidth={1.9} /> }
      );
    }
    return items;
  }, [user]);
}

import { Toaster } from "react-hot-toast";

import { CartProvider } from "../contexts/CartContext";

export function Providers({ children }) {
  return (
    <CartProvider>
      {children}

      <Toaster position="top-center" />
    </CartProvider>
  );
}

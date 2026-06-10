import { createBrowserRouter } from "react-router-dom";

import { AppLayout } from "../layouts/AppLayout";

import { MenuPage } from "../pages/menu/MenuPage";
import { CartPage } from "../pages/cart/CartPage";
import { CheckoutPage } from "../pages/checkout/CheckoutPage";
import { TrackingPage } from "../pages/tracking/TrackingPage";
import { ProductDetailsPage } from "../pages/products/ProductDetailsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <MenuPage />,
      },
      {
        path: "cart",
        element: <CartPage />,
      },
      {
        path: "checkout",
        element: <CheckoutPage />,
      },
      {
        path: "tracking/:orderId",
        element: <TrackingPage />,
      },
      {
        path: "/products/:id",
        element: <ProductDetailsPage />,
      },
    ],
  },
]);

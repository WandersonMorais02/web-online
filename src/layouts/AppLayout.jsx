import { Outlet, NavLink } from "react-router-dom";
import {
  ClipboardList,
  Home,
  ShoppingCart,
  ChefHat,
  Clock,
} from "lucide-react";

import { useCart } from "../contexts/CartContext";

export function AppLayout() {
  const { count } = useCart();

  return (
    <div className="min-h-screen bg-[#f7f7f7] text-zinc-950">
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        <aside className="hidden w-72 shrink-0 bg-[#101214] px-6 py-8 text-white lg:flex lg:flex-col">
          <div className="mb-10 flex items-center gap-3">
            <ChefHat className="text-yellow-400" size={34} />

            <div>
              <strong className="block text-2xl font-black leading-5">
                Delicias e Sabores
              </strong>
              <span className="text-xl font-black text-red-500">
                Online
              </span>
            </div>
          </div>

          <nav className="space-y-3">
            <SideLink to="/" label="Cardápio" icon={Home} />
            <SideLink
              to="/cart"
              label="Carrinho"
              icon={ShoppingCart}
              count={count}
            />
            <SideLink
              to="/tracking/local"
              label="Acompanhar Pedido"
              icon={ClipboardList}
            />
          </nav>

          <div className="mt-auto border-t border-yellow-400/70 pt-6">
            <div className="mb-8 flex gap-3 text-sm text-zinc-300">
              <Clock size={20} />
              <div>
                <p className="font-bold text-white">Horário</p>
                <p>Segunda a Domingo</p>
                <p>10h30 - 23h30</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm font-bold">
              <ChefHat className="text-yellow-400" size={22} />
              Delicias e Sabores Online
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-zinc-100 bg-white/95 px-4 py-4 backdrop-blur lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ChefHat className="text-red-600" size={34} />

                <div>
                  <strong className="block text-xl font-black leading-5">
                    Delicias e Sabores
                  </strong>
                  <span className="text-lg font-black text-red-600">
                    Online
                  </span>
                </div>
              </div>

              <div className="hidden flex-1 justify-center md:flex">
                <div className="w-full max-w-md rounded-full border border-zinc-200 bg-white px-4 py-3 shadow-sm">
                  <input
                    placeholder="Buscar produto..."
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>

              <NavLink
                to="/cart"
                className="relative rounded-full border border-zinc-200 bg-white px-4 py-3 text-sm font-bold shadow-sm"
              >
                Carrinho
                {count > 0 && (
                  <span className="ml-2 rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-black text-black">
                    {count}
                  </span>
                )}
              </NavLink>
            </div>
          </header>

          <main className="flex-1 px-4 py-5 lg:px-8">
            <Outlet />
          </main>

          <footer className="hidden bg-[#101214] px-8 py-5 text-right text-xs text-zinc-400 lg:block">
            © 2026 Restaurante Online. Todos os direitos reservados.
          </footer>
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200 bg-white px-4 py-2 shadow-2xl lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
          <BottomLink to="/" label="Cardápio" icon={Home} />
          <BottomLink
            to="/cart"
            label="Carrinho"
            icon={ShoppingCart}
            count={count}
          />
          <BottomLink
            to="/tracking/local"
            label="Acompanhar"
            icon={ClipboardList}
          />
        </div>
      </nav>
    </div>
  );
}

function SideLink({ to, label, icon: Icon, count }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        [
          "relative flex items-center gap-3 rounded-2xl px-4 py-4 text-sm font-black transition",
          isActive
            ? "bg-red-600 text-white shadow-lg shadow-red-600/30"
            : "text-zinc-300 hover:bg-white/10 hover:text-white",
        ].join(" ")
      }
    >
      <Icon size={22} />
      {label}

      {count > 0 && (
        <span className="ml-auto rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-black text-black">
          {count}
        </span>
      )}
    </NavLink>
  );
}

function BottomLink({ to, label, icon: Icon, count }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        [
          "relative flex flex-col items-center justify-center rounded-2xl px-3 py-2 text-xs font-black",
          isActive ? "bg-red-600 text-white" : "text-zinc-700",
        ].join(" ")
      }
    >
      <Icon size={22} />
      {label}

      {count > 0 && (
        <span className="absolute right-3 top-1 rounded-full bg-yellow-400 px-2 py-0.5 text-[10px] font-black text-black">
          {count}
        </span>
      )}
    </NavLink>
  );
}

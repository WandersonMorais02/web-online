import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { useCart } from "../../contexts/CartContext";

function getImageUrl(path) {
  if (!path) return null;

  return `${import.meta.env.VITE_SOCKET_URL}/${path}`;
}

export function CartPage() {
  const navigate = useNavigate();

  const {
    items,
    total,
    increase,
    decrease,
    removeItem,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-400 text-black">
          <ShoppingBag size={30} />
        </div>

        <h1 className="text-xl font-black text-black">
          Seu carrinho está vazio
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Adicione produtos do cardápio para continuar.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex rounded-2xl bg-red-600 px-5 py-4 font-bold text-white"
        >
          Ver cardápio
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black text-black">
        Carrinho
      </h1>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.productId}
            className="flex gap-3 rounded-3xl bg-white p-3 shadow-sm"
          >
            {item.image ? (
              <img
                src={getImageUrl(item.image)}
                alt={item.name}
                className="h-20 w-20 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 text-xs text-slate-400">
                sem img
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h2 className="line-clamp-2 font-black text-black">
                {item.name}
              </h2>

              <p className="mt-1 text-sm font-bold text-red-600">
                {Number(item.price).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </p>

              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => decrease(item.productId)}
                    className="rounded-full bg-slate-100 p-2 text-black"
                  >
                    <Minus size={16} />
                  </button>

                  <strong className="w-6 text-center">
                    {item.quantity}
                  </strong>

                  <button
                    onClick={() => increase(item.productId)}
                    className="rounded-full bg-yellow-400 p-2 text-black"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  onClick={() => removeItem(item.productId)}
                  className="rounded-full bg-red-50 p-2 text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-3xl bg-black p-5 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-300">Total</span>

          <strong className="text-2xl text-yellow-400">
            {Number(total).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </strong>
        </div>

        <button
          onClick={() => navigate("/checkout")}
          className="mt-5 w-full rounded-2xl bg-red-600 px-4 py-4 font-black text-white active:scale-[0.98]"
        >
          Finalizar pedido
        </button>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Minus,
  Plus,
  ShoppingCart,
} from "lucide-react";
import toast from "react-hot-toast";

import { api } from "../../services/api";
import { useCart } from "../../contexts/CartContext";

function getImageUrl(path) {
  if (!path) return null;

  return `${import.meta.env.VITE_SOCKET_URL}/${path}`;
}

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addItem } = useCart();

  const [loading, setLoading] = useState(true);

  const [product, setProduct] = useState(null);

  const [quantity, setQuantity] = useState(1);

  const [notes, setNotes] = useState("");

  async function loadProduct() {
    try {
      setLoading(true);

      const response = await api.get(`/products/${id}`);

      setProduct(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Produto não encontrado"
      );

      navigate("/");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProduct();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

    function increase() {
    setQuantity((value) => value + 1);
  }

  function decrease() {
    setQuantity((value) =>
      value > 1 ? value - 1 : 1
    );
  }

  function handleAddToCart() {
    for (let i = 0; i < quantity; i++) {
      addItem({
        ...product,
        notes,
      });
    }

    toast.success("Produto adicionado");

    navigate("/cart");
  }

  if (loading) {
    return (
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        Carregando produto...
      </div>
    );
  }

  if (!product) {
    return null;
  }

  const total = Number(product.price) * quantity;

    return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="mb-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 font-bold shadow-sm"
      >
        <ArrowLeft size={18} />
        Voltar
      </button>

      <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
        {product.image && (
          <img
            src={getImageUrl(product.image)}
            alt={product.name}
            className="h-72 w-full object-cover"
          />
        )}

        <div className="p-5">
          <h1 className="text-3xl font-black text-zinc-950">
            {product.name}
          </h1>

          <p className="mt-3 text-zinc-600">
            {product.description}
          </p>

          <div className="mt-4 flex items-center gap-2 text-sm text-zinc-500">
            <Clock size={16} />

            {product.estimatedMinutes || 15} min
          </div>

          <strong className="mt-4 block text-3xl font-black text-red-600">
            {Number(product.price).toLocaleString(
              "pt-BR",
              {
                style: "currency",
                currency: "BRL",
              }
            )}
          </strong>

          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={decrease}
              className="rounded-full bg-zinc-100 p-3"
            >
              <Minus size={18} />
            </button>

            <span className="text-xl font-black">
              {quantity}
            </span>

            <button
              onClick={increase}
              className="rounded-full bg-yellow-400 p-3"
            >
              <Plus size={18} />
            </button>
          </div>

          <label className="mt-6 block">
            <span className="mb-2 block font-bold">
              Observação
            </span>

            <textarea
              value={notes}
              onChange={(event) =>
                setNotes(event.target.value)
              }
              className="min-h-28 w-full rounded-2xl border border-zinc-200 px-4 py-3"
              placeholder="Ex: sem cebola, molho separado..."
            />
          </label>

          <button
            onClick={handleAddToCart}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-red-600 px-4 py-4 font-black text-white"
          >
            <ShoppingCart size={20} />

            Adicionar ao carrinho •{" "}
            {total.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </button>
        </div>
      </div>
    </div>
  );
}

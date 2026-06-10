import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, ChefHat, Clock, CreditCard, Truck } from "lucide-react";
import toast from "react-hot-toast";

import { api } from "../../services/api";
import { useCart } from "../../contexts/CartContext";

function getImageUrl(path) {
  if (!path) return null;

  return `${import.meta.env.VITE_SOCKET_URL}/${path}`;
}

export function MenuPage() {
  const { addItem } = useCart();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function loadProducts() {
    try {
      setLoading(true);

      const response = await api.get("/products", {
        params: {
          limit: 100,
        },
      });

      const list = response.data.data || response.data || [];

      const visibleProducts = list.filter((product) => {
        return product.isActive !== false && product.isAvailable !== false;
      });

      setProducts(visibleProducts);
    } catch {
      toast.error("Erro ao carregar cardápio");
    } finally {
      setLoading(false);
    }
  }

  async function loadCategories() {
    try {
      const response = await api.get("/categories", {
        params: {
          limit: 100,
          isActive: true,
        },
      });

      setCategories(response.data.data || response.data || []);
    } catch {
      toast.error("Erro ao carregar categorias");
    }
  }

  function handleAdd(product) {
    addItem(product);
    toast.success("Produto adicionado ao carrinho");
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProducts();
    loadCategories();
  }, []);

  const filteredProducts = useMemo(() => {
    let list = products;

    if (selectedCategoryId) {
      list = list.filter((product) => {
        const productCategoryId =
          product.category?.id ||
          product.category?._id ||
          product.categoryId?.id ||
          product.categoryId?._id ||
          product.categoryId;

        return String(productCategoryId) === String(selectedCategoryId);
      });
    }

    if (search.trim()) {
      const term = search.trim().toLowerCase();

      list = list.filter((product) => {
        return (
          product.name?.toLowerCase().includes(term) ||
          product.description?.toLowerCase().includes(term)
        );
      });
    }

    return list;
  }, [products, selectedCategoryId, search]);

  return (
    <div>
      <section className="relative mb-5 overflow-hidden rounded-[2rem] bg-red-600 p-6 text-white shadow-lg lg:p-8">
        <div className="relative z-10">
          <p className="text-sm font-black text-yellow-300">
            Bem-vindo
          </p>

          <h1 className="mt-1 text-2xl font-black lg:text-4xl">
            Escolha seu pedido
          </h1>

          <p className="mt-2 text-sm text-red-50 lg:text-base">
            Cardápio rápido, simples e direto.
          </p>
        </div>

        <ChefHat
          size={150}
          className="absolute -right-5 bottom-0 text-white/10 lg:right-8 lg:size-44"
        />
      </section>

      <div className="mb-4 flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-3 shadow-sm">
        <Search size={18} className="text-zinc-400" />

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full bg-transparent text-sm outline-none"
          placeholder="Buscar produto..."
        />
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedCategoryId("")}
          className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold shadow-sm ${
            !selectedCategoryId
              ? "bg-zinc-950 text-white"
              : "bg-white text-zinc-700"
          }`}
        >
          Todos
        </button>

        {categories.map((category) => {
          const categoryId = category.id || category._id;

          return (
            <button
              key={categoryId}
              onClick={() => setSelectedCategoryId(categoryId)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold shadow-sm ${
                String(selectedCategoryId) === String(categoryId)
                  ? "bg-zinc-950 text-white"
                  : "bg-white text-zinc-700"
              }`}
            >
              {category.name}
            </button>
          );
        })}
      </div>

      <h2 className="mb-4 text-xl font-black text-zinc-950">
        Destaques
      </h2>

      {loading ? (
        <div className="rounded-3xl bg-white p-5 text-sm text-zinc-500 shadow-sm">
          Carregando cardápio...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-3xl bg-white p-5 text-sm text-zinc-500 shadow-sm">
          Nenhum produto disponível.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:gap-5">
          {filteredProducts.map((product) => (
              <article
                key={product.id}
                onClick={() => navigate(`/products/${product.id}`)}
                className="cursor-pointer overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
              <div className="relative">
                {product.image ? (
                  <img
                    src={getImageUrl(product.image)}
                    alt={product.name}
                    className="h-32 w-full object-cover md:h-40"
                  />
                ) : (
                  <div className="flex h-32 w-full items-center justify-center bg-zinc-100 text-xs text-zinc-400 md:h-40">
                    sem imagem
                  </div>
                )}

                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    handleAdd(product);
                  }}
                >
                  <Plus size={18} />
                </button>
              </div>

              <div className="p-3">
                <h3 className="line-clamp-2 min-h-10 text-sm font-black text-zinc-950">
                  {product.name}
                </h3>

                <p className="mt-1 line-clamp-2 min-h-8 text-xs text-zinc-500">
                  {product.description || "Sem descrição"}
                </p>

                <strong className="mt-3 block text-base font-black text-red-600">
                  {Number(product.price).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </strong>
              </div>
            </article>
          ))}
        </div>
      )}

      <section className="mt-8 hidden grid-cols-3 gap-4 lg:grid">
        <InfoCard icon={Clock} title="Rápido e prático" text="Peça em poucos cliques" />
        <InfoCard icon={Truck} title="Acompanhe seu pedido" text="Em tempo real" />
        <InfoCard icon={CreditCard} title="Pagamento na entrega" text="Mais comodidade" />
      </section>
    </div>
  );
}

function InfoCard({ icon: Icon, title, text }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <Icon size={24} />
      </div>

      <div>
        <strong className="block text-sm font-black text-zinc-950">
          {title}
        </strong>

        <p className="text-xs text-zinc-500">
          {text}
        </p>
      </div>
    </div>
  );
}

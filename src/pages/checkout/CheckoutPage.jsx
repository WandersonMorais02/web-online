import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Banknote,
  CheckCircle,
  CreditCard,
  MapPin,
  Smartphone,
  User,
} from "lucide-react";
import toast from "react-hot-toast";

import { api } from "../../services/api";
import { useCart } from "../../contexts/CartContext";

const paymentMethods = [
  {
    value: "PIX",
    label: "Pix",
    icon: Smartphone,
  },
  {
    value: "CASH",
    label: "Dinheiro",
    icon: Banknote,
  },
  {
    value: "CREDIT_CARD",
    label: "Crédito",
    icon: CreditCard,
  },
  {
    value: "DEBIT_CARD",
    label: "Débito",
    icon: CreditCard,
  },
];

export function CheckoutPage() {
  const navigate = useNavigate();

  const { items, total, clearCart } = useCart();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    deliveryType: "DELIVERY",
    paymentMethod: "PIX",
    cashChangeFor: "",
    street: "",
    number: "",
    neighborhood: "",
    complement: "",
    reference: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);

  function updateForm(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function buildAddress() {
    if (form.deliveryType !== "DELIVERY") {
      return null;
    }

    return {
      street: form.street.trim(),
      number: form.number.trim(),
      neighborhood: form.neighborhood.trim(),
      complement: form.complement.trim() || null,
      reference: form.reference.trim() || null,
    };
  }

  function buildOrderNotes() {
    const lines = [];

    lines.push(
      form.deliveryType === "DELIVERY"
        ? "Tipo: Entrega"
        : "Tipo: Retirada"
    );

    lines.push(`Pagamento: ${form.paymentMethod}`);

    if (form.paymentMethod === "CASH") {
      lines.push(
        `Troco para: ${
          form.cashChangeFor.trim() || "Não informado"
        }`
      );
    }

    if (form.deliveryType === "DELIVERY") {
      lines.push(`Endereço: ${form.street}, ${form.number}`);
      lines.push(`Bairro: ${form.neighborhood}`);
      lines.push(`Complemento: ${form.complement || "-"}`);
      lines.push(`Referência: ${form.reference || "-"}`);
    }

    lines.push(`Observação: ${form.notes || "-"}`);

    return lines.join("\n");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (items.length === 0) {
      toast.error("Seu carrinho está vazio");
      return;
    }

    if (!form.name.trim()) {
      toast.error("Informe seu nome");
      return;
    }

    if (!form.phone.trim()) {
      toast.error("Informe seu telefone");
      return;
    }

    if (form.deliveryType === "DELIVERY") {
      if (
        !form.street.trim() ||
        !form.number.trim() ||
        !form.neighborhood.trim()
      ) {
        toast.error("Informe rua, número e bairro");
        return;
      }
    }

    try {
      setLoading(true);

      const customerResponse = await api.post("/customers", {
        name: form.name.trim(),
        phone: form.phone.trim(),
        type: "ONLINE",
        address: buildAddress(),
      });

      const orderResponse = await api.post("/orders", {
        source: "ONLINE",
        customerId: customerResponse.data.id,
        deliveryType: form.deliveryType,
        paymentMethod: form.paymentMethod,
        notes: buildOrderNotes(),
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          notes: item.notes || undefined,
        })),
      });

      await api.patch(`/orders/${orderResponse.data.id}/confirm`);

      clearCart();

      toast.success("Pedido enviado com sucesso");

      navigate(`/tracking/${orderResponse.data.id}`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Erro ao finalizar pedido"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black text-zinc-950">
        Finalizar pedido
      </h1>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white p-5 shadow-sm"
      >
        <div className="mb-5 flex items-center gap-2">
          <User size={20} className="text-red-600" />
          <strong className="text-lg font-black text-zinc-950">
            Seus dados
          </strong>
        </div>

        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-bold text-zinc-950">
            Nome
          </span>

          <input
            value={form.name}
            onChange={(event) => updateForm("name", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-4 text-base outline-none focus:border-red-600"
            placeholder="Seu nome"
          />
        </label>

        <label className="mb-5 block">
          <span className="mb-1 block text-sm font-bold text-zinc-950">
            Telefone
          </span>

          <input
            value={form.phone}
            onChange={(event) => updateForm("phone", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-4 text-base outline-none focus:border-red-600"
            placeholder="(00) 00000-0000"
          />
        </label>

        <div className="mb-5">
          <span className="mb-2 block text-sm font-bold text-zinc-950">
            Tipo de pedido
          </span>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => updateForm("deliveryType", "DELIVERY")}
              className={
                form.deliveryType === "DELIVERY"
                  ? "rounded-2xl bg-red-600 px-4 py-4 font-black text-white"
                  : "rounded-2xl bg-zinc-100 px-4 py-4 font-black text-zinc-700"
              }
            >
              Entrega
            </button>

            <button
              type="button"
              onClick={() => updateForm("deliveryType", "PICKUP")}
              className={
                form.deliveryType === "PICKUP"
                  ? "rounded-2xl bg-red-600 px-4 py-4 font-black text-white"
                  : "rounded-2xl bg-zinc-100 px-4 py-4 font-black text-zinc-700"
              }
            >
              Retirada
            </button>
          </div>
        </div>

        {form.deliveryType === "DELIVERY" && (
          <>
            <div className="mb-5 mt-6 flex items-center gap-2">
              <MapPin size={20} className="text-red-600" />
              <strong className="text-lg font-black text-zinc-950">
                Endereço de entrega
              </strong>
            </div>

            <label className="mb-4 block">
              <span className="mb-1 block text-sm font-bold text-zinc-950">
                Rua / Avenida
              </span>

              <input
                value={form.street}
                onChange={(event) =>
                  updateForm("street", event.target.value)
                }
                className="w-full rounded-2xl border border-zinc-300 px-4 py-4 text-base outline-none focus:border-red-600"
                placeholder="Ex: Rua das Flores"
              />
            </label>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-sm font-bold text-zinc-950">
                  Número
                </span>

                <input
                  value={form.number}
                  onChange={(event) =>
                    updateForm("number", event.target.value)
                  }
                  className="w-full rounded-2xl border border-zinc-300 px-4 py-4 text-base outline-none focus:border-red-600"
                  placeholder="123"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-bold text-zinc-950">
                  Bairro
                </span>

                <input
                  value={form.neighborhood}
                  onChange={(event) =>
                    updateForm("neighborhood", event.target.value)
                  }
                  className="w-full rounded-2xl border border-zinc-300 px-4 py-4 text-base outline-none focus:border-red-600"
                  placeholder="Centro"
                />
              </label>
            </div>

            <label className="mb-4 block">
              <span className="mb-1 block text-sm font-bold text-zinc-950">
                Complemento
              </span>

              <input
                value={form.complement}
                onChange={(event) =>
                  updateForm("complement", event.target.value)
                }
                className="w-full rounded-2xl border border-zinc-300 px-4 py-4 text-base outline-none focus:border-red-600"
                placeholder="Casa, apto, bloco..."
              />
            </label>

            <label className="mb-5 block">
              <span className="mb-1 block text-sm font-bold text-zinc-950">
                Ponto de referência
              </span>

              <input
                value={form.reference}
                onChange={(event) =>
                  updateForm("reference", event.target.value)
                }
                className="w-full rounded-2xl border border-zinc-300 px-4 py-4 text-base outline-none focus:border-red-600"
                placeholder="Próximo a..."
              />
            </label>
          </>
        )}

        <div className="mb-5">
          <span className="mb-2 block text-sm font-bold text-zinc-950">
            Forma de pagamento
          </span>

          <div className="grid grid-cols-2 gap-2">
            {paymentMethods.map((method) => {
              const Icon = method.icon;

              return (
                <button
                  key={method.value}
                  type="button"
                  onClick={() =>
                    updateForm("paymentMethod", method.value)
                  }
                  className={
                    form.paymentMethod === method.value
                      ? "flex items-center justify-center gap-2 rounded-2xl bg-zinc-950 px-4 py-4 font-black text-white"
                      : "flex items-center justify-center gap-2 rounded-2xl bg-zinc-100 px-4 py-4 font-black text-zinc-700"
                  }
                >
                  <Icon size={18} />
                  {method.label}
                </button>
              );
            })}
          </div>
        </div>

        {form.paymentMethod === "CASH" && (
          <label className="mb-5 block">
            <span className="mb-1 block text-sm font-bold text-zinc-950">
              Troco para quanto?
            </span>

            <input
              value={form.cashChangeFor}
              onChange={(event) =>
                updateForm("cashChangeFor", event.target.value)
              }
              className="w-full rounded-2xl border border-zinc-300 px-4 py-4 text-base outline-none focus:border-red-600"
              placeholder="Ex: 100,00"
            />
          </label>
        )}

        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-bold text-zinc-950">
            Observação do pedido
          </span>

          <textarea
            value={form.notes}
            onChange={(event) => updateForm("notes", event.target.value)}
            className="min-h-28 w-full rounded-2xl border border-zinc-300 px-4 py-4 text-base outline-none focus:border-red-600"
            placeholder="Ex: sem cebola, pouco sal..."
          />
        </label>

        <div className="mb-5 rounded-2xl bg-yellow-400 p-4 text-black">
          <div className="flex items-center justify-between">
            <span className="font-bold">Total</span>

            <strong className="text-xl">
              {Number(total).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </strong>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-600 px-4 py-4 font-black text-white disabled:opacity-60"
        >
          <CheckCircle size={20} />
          {loading ? "Enviando..." : "Enviar pedido"}
        </button>
      </form>
    </div>
  );
}

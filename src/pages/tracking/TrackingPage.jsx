import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  CheckCircle,
  Clock,
  Home,
  KeyRound,
  MapPin,
  PackageCheck,
  RefreshCcw,
  Truck,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { api } from "../../services/api";

const statusLabels = {
  DRAFT: "Rascunho",
  OPEN: "Pedido recebido",
  IN_PREPARATION: "Em preparo",
  READY: "Pronto",
  DELIVERED: "Entregue",
  CLOSED: "Finalizado",
  CANCELED: "Cancelado",
};

const deliveryStatusLabels = {
  PENDING: "Aguardando entrega",
  ASSIGNED: "Entregador atribuído",
  OUT_FOR_DELIVERY: "Saiu para entrega",
  DELIVERED: "Entregue",
  FAILED: "Falha na entrega",
};

const paymentLabels = {
  PENDING: "Pendente",
  PAID: "Pago",
  PARTIAL: "Parcial",
  CANCELED: "Cancelado",
};

const steps = [
  {
    key: "OPEN",
    label: "Recebido",
  },
  {
    key: "IN_PREPARATION",
    label: "Preparo",
  },
  {
    key: "READY",
    label: "Pronto",
  },
  {
    key: "OUT_FOR_DELIVERY",
    label: "Saiu para entrega",
  },
  {
    key: "DELIVERED",
    label: "Entregue",
  },
];

function getStepIndex(order) {
  if (!order) return 0;

  if (order.status === "CANCELED") return 0;

  if (order.deliveryStatus === "DELIVERED" || order.status === "DELIVERED") {
    return 4;
  }

  if (order.deliveryStatus === "OUT_FOR_DELIVERY") {
    return 3;
  }

  if (order.status === "READY") {
    return 2;
  }

  if (order.status === "IN_PREPARATION") {
    return 1;
  }

  return 0;
}

export function TrackingPage() {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  async function loadOrder() {
    if (orderId === "local") return;

    try {
      setLoading(true);

      const response = await api.get(`/orders/${orderId}`);
      setOrder(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Erro ao carregar pedido"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadOrder();

    const interval = setInterval(loadOrder, 15000);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const currentStep = useMemo(() => {
    return getStepIndex(order);
  }, [order]);

  if (orderId === "local") {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
        <Clock className="mx-auto mb-4 text-red-600" size={42} />

        <h1 className="text-xl font-black text-black">
          Nenhum pedido selecionado
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          Finalize um pedido para acompanhar o status.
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

  if (!order) {
    return (
      <div className="rounded-3xl bg-white p-5 text-sm text-zinc-500 shadow-sm">
        {loading ? "Carregando pedido..." : "Pedido não encontrado."}
      </div>
    );
  }

  const isCanceled = order.status === "CANCELED";
  const isDelivery = order.deliveryType === "DELIVERY";
  const address = order.customer?.address;

  return (
    <div>
      <div className="mb-4 rounded-3xl bg-black p-5 text-white shadow-xl">
        <p className="text-sm font-bold text-yellow-400">
          Acompanhamento
        </p>

        <h1 className="mt-1 text-2xl font-black">
          Pedido {order.code}
        </h1>

        <p className="mt-2 text-sm text-zinc-300">
          Status atual: {statusLabels[order.status] || order.status}
        </p>

        {isDelivery && (
          <p className="mt-1 text-sm text-zinc-300">
            Entrega:{" "}
            {deliveryStatusLabels[order.deliveryStatus] ||
              order.deliveryStatus}
          </p>
        )}
      </div>

      {isDelivery && order.deliveryCode && (
        <div className="mb-4 rounded-3xl border-2 border-yellow-400 bg-yellow-50 p-5 text-black shadow-sm">
          <div className="flex items-center gap-3">
            <KeyRound className="text-red-600" size={28} />

            <div>
              <p className="text-sm font-bold text-zinc-600">
                Código de entrega
              </p>

              <strong className="text-3xl font-black tracking-widest">
                {order.deliveryCode}
              </strong>

              <p className="mt-1 text-xs text-zinc-500">
                Informe esse código ao entregador no recebimento.
              </p>
            </div>
          </div>
        </div>
      )}

      {isCanceled || order.deliveryStatus === "FAILED" ? (
        <div className="rounded-3xl bg-red-50 p-5 text-red-700 shadow-sm">
          <div className="flex items-center gap-3">
            <XCircle size={26} />

            <div>
              <strong>
                {isCanceled ? "Pedido cancelado" : "Entrega com falha"}
              </strong>

              <p className="text-sm">
                Entre em contato com o restaurante para mais detalhes.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="space-y-4">
            {steps
              .filter((step) => isDelivery || step.key !== "OUT_FOR_DELIVERY")
              .map((step, index) => {
                const active = index <= currentStep;

                return (
                  <div
                    key={step.key}
                    className="flex items-center gap-3"
                  >
                    <div
                      className={
                        active
                          ? "flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white"
                          : "flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 text-zinc-400"
                      }
                    >
                      {step.key === "OUT_FOR_DELIVERY" ? (
                        <Truck size={20} />
                      ) : active ? (
                        <CheckCircle size={20} />
                      ) : (
                        <Clock size={20} />
                      )}
                    </div>

                    <div>
                      <strong
                        className={
                          active ? "text-black" : "text-zinc-400"
                        }
                      >
                        {step.label}
                      </strong>

                      {index === currentStep && (
                        <p className="text-xs text-red-600">
                          etapa atual
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>

          <button
            onClick={loadOrder}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-yellow-400 px-4 py-4 font-black text-black"
          >
            <RefreshCcw size={18} />
            Atualizar status
          </button>
        </div>
      )}

      {isDelivery && address && (
        <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <MapPin className="text-red-600" size={20} />
            <strong className="text-black">Endereço de entrega</strong>
          </div>

          <div className="text-sm text-zinc-600">
            <p>
              {address.street}, {address.number}
            </p>
            <p>Bairro: {address.neighborhood}</p>

            {address.complement && <p>Complemento: {address.complement}</p>}
            {address.reference && <p>Referência: {address.reference}</p>}
          </div>
        </div>
      )}

      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <PackageCheck className="text-red-600" size={20} />
          <strong className="text-black">Resumo</strong>
        </div>

        <div className="rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-600">
          <p>
            Pagamento: {order.paymentMethod || "-"} ·{" "}
            {paymentLabels[order.paymentStatus] || order.paymentStatus}
          </p>

          <p className="mt-1 font-black text-zinc-950">
            Total:{" "}
            {Number(order.total).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <PackageCheck className="text-red-600" size={20} />
          <strong className="text-black">Itens</strong>
        </div>

        <div className="space-y-2">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between rounded-2xl bg-zinc-50 p-3"
            >
              <div>
                <p className="font-bold text-black">
                  {item.quantity}x {item.name}
                </p>

                <p className="text-xs text-zinc-500">
                  {item.status}
                </p>
              </div>

              <strong className="text-sm text-red-600">
                {Number(item.total).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </strong>
            </div>
          ))}
        </div>
      </div>

      <Link
        to="/"
        className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-black px-4 py-4 font-black text-white"
      >
        <Home size={18} />
        Voltar ao cardápio
      </Link>
    </div>
  );
}

import { ETIQUETA_ESTADO_PEDIDO } from "@/lib/formato";

const COLOR_ESTADO: Record<string, string> = {
  pendiente_pago: "bg-yellow-100 text-yellow-900",
  pagado: "bg-blue-100 text-blue-900",
  pendiente_validacion_qf: "bg-amber-100 text-amber-900",
  en_preparacion: "bg-indigo-100 text-indigo-900",
  despachado: "bg-cyan-100 text-cyan-900",
  entregado: "bg-brand-green/15 text-brand-green",
  cancelado: "bg-red-100 text-red-900",
};

export function EstadoPedidoBadge({ estado }: { estado: string }) {
  return (
    <span
      className={`rounded px-2 py-0.5 text-xs font-medium ${COLOR_ESTADO[estado] ?? ""}`}
    >
      {ETIQUETA_ESTADO_PEDIDO[estado] ?? estado.replaceAll("_", " ")}
    </span>
  );
}

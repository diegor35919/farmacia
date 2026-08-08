import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatearPrecio, ETIQUETA_CONDICION_VENTA } from "@/lib/formato";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { CambiarEstadoPedido } from "@/components/admin/CambiarEstadoPedido";
import { EstadoPedidoBadge } from "@/components/admin/EstadoPedidoBadge";
import { AsignarDespacho } from "@/components/admin/AsignarDespacho";
import { AccionesReceta } from "@/components/admin/AccionesReceta";

export const metadata = { title: "Detalle de pedido — Admin" };

interface Props {
  params: Promise<{ id: string }>;
}

const ETIQUETA_ESTADO_RECETA: Record<string, string> = {
  pendiente: "Pendiente de validación",
  validada: "Validada",
  rechazada: "Rechazada",
};

export default async function AdminPedidoDetallePage({ params }: Props) {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: pedido } = await supabase
    .from("pedidos")
    .select(
      `id, estado, subtotal, costo_despacho, total, requiere_receta, courier,
       numero_seguimiento, metodo_pago, created_at,
       clientes(nombre, email, telefono, rut),
       direcciones(calle, numero, comuna, ciudad, referencia),
       pedido_items(cantidad, precio_unitario, productos(nombre, sku_codigo, condicion_venta)),
       recetas(id, tipo, estado, motivo_rechazo)`,
    )
    .eq("id", id)
    .maybeSingle();

  if (!pedido) notFound();

  const cliente = pedido.clientes as unknown as {
    nombre: string;
    email: string;
    telefono: string;
    rut: string | null;
  } | null;
  const direccion = pedido.direcciones as unknown as {
    calle: string;
    numero: string | null;
    comuna: string;
    ciudad: string;
    referencia: string | null;
  } | null;
  const items = (pedido.pedido_items ?? []) as unknown as Array<{
    cantidad: number;
    precio_unitario: number;
    productos: { nombre: string; sku_codigo: string; condicion_venta: string | null } | null;
  }>;
  const receta = pedido.recetas as unknown as {
    id: string;
    tipo: string;
    estado: string;
    motivo_rechazo: string | null;
  } | null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon-sm">
          <Link href="/admin/pedidos">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold">Pedido</h1>
        <EstadoPedidoBadge estado={pedido.estado} />
        <span className="text-sm text-muted-foreground">
          {new Date(pedido.created_at).toLocaleString("es-CL")}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Cliente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p className="font-medium">{cliente?.nombre}</p>
            <p className="text-muted-foreground">{cliente?.email}</p>
            <p className="text-muted-foreground">{cliente?.telefono}</p>
            {cliente?.rut && <p className="text-muted-foreground">RUT: {cliente.rut}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dirección de despacho</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {direccion ? (
              <>
                <p>
                  {direccion.calle} {direccion.numero ?? ""}
                </p>
                <p>
                  {direccion.comuna}, {direccion.ciudad}
                </p>
                {direccion.referencia && (
                  <p className="text-muted-foreground">{direccion.referencia}</p>
                )}
              </>
            ) : (
              <p className="text-muted-foreground">Sin dirección registrada.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-1.5 pr-3">Producto</th>
                  <th className="py-1.5 pr-3">Cantidad</th>
                  <th className="py-1.5 pr-3">Precio unitario</th>
                  <th className="py-1.5">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((item, i) => (
                  <tr key={i}>
                    <td className="py-1.5 pr-3">
                      <div>{item.productos?.nombre ?? "—"}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.productos?.sku_codigo}
                        {item.productos?.condicion_venta &&
                          item.productos.condicion_venta !== "directa" &&
                          ` · ${ETIQUETA_CONDICION_VENTA[item.productos.condicion_venta]}`}
                      </div>
                    </td>
                    <td className="py-1.5 pr-3">{item.cantidad}</td>
                    <td className="py-1.5 pr-3">{formatearPrecio(item.precio_unitario)}</td>
                    <td className="py-1.5">
                      {formatearPrecio(item.precio_unitario * item.cantidad)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Separator className="my-3" />

          <div className="ml-auto max-w-xs space-y-1 text-sm">
            <p className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatearPrecio(pedido.subtotal)}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-muted-foreground">Despacho</span>
              <span>{formatearPrecio(pedido.costo_despacho)}</span>
            </p>
            <p className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatearPrecio(pedido.total)}</span>
            </p>
          </div>
        </CardContent>
      </Card>

      {pedido.requiere_receta && (
        <Card>
          <CardHeader>
            <CardTitle>Receta médica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {receta ? (
              <>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{receta.tipo}</Badge>
                  <span className="text-muted-foreground">
                    {ETIQUETA_ESTADO_RECETA[receta.estado] ?? receta.estado}
                  </span>
                </div>
                {receta.motivo_rechazo && (
                  <p className="text-red-600">Motivo de rechazo: {receta.motivo_rechazo}</p>
                )}
                {receta.estado === "pendiente" && <AccionesReceta recetaId={receta.id} />}
              </>
            ) : (
              <p className="text-amber-700">
                Este pedido requiere receta pero todavía no se ha subido.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Estado del pedido</CardTitle>
        </CardHeader>
        <CardContent>
          <CambiarEstadoPedido pedidoId={pedido.id} estadoActual={pedido.estado} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Despacho / courier</CardTitle>
        </CardHeader>
        <CardContent>
          <AsignarDespacho
            pedidoId={pedido.id}
            courier={pedido.courier}
            numeroSeguimiento={pedido.numero_seguimiento}
          />
        </CardContent>
      </Card>
    </div>
  );
}

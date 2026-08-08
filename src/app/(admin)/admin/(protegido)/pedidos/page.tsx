import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatearPrecio, ETIQUETA_ESTADO_PEDIDO } from "@/lib/formato";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CambiarEstadoPedido } from "@/components/admin/CambiarEstadoPedido";
import { EstadoPedidoBadge } from "@/components/admin/EstadoPedidoBadge";
import type { EstadoPedido } from "@/types/database";

export const metadata = { title: "Pedidos — Admin" };

const PAGE_SIZE = 25;

const ESTADOS_FILTRO: EstadoPedido[] = [
  "pendiente_pago",
  "pagado",
  "pendiente_validacion_qf",
  "en_preparacion",
  "despachado",
  "entregado",
  "cancelado",
];

interface Props {
  searchParams: Promise<{ estado?: string; q?: string; page?: string }>;
}

export default async function AdminPedidosPage({ searchParams }: Props) {
  const { estado, q, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const supabase = createAdminClient();

  let query = supabase
    .from("pedidos")
    .select(
      "id, estado, total, requiere_receta, courier, created_at, clientes!inner(nombre, email, telefono), direcciones(calle, numero, comuna)",
    )
    .neq("estado", "carrito")
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (estado && ESTADOS_FILTRO.includes(estado as EstadoPedido))
    query = query.eq("estado", estado);

  if (q?.trim()) {
    const termino = q.trim().replace(/[%,]/g, "");
    query = query.or(`nombre.ilike.%${termino}%,email.ilike.%${termino}%`, {
      referencedTable: "clientes",
    });
  }

  const { data: pedidos } = await query;

  function hrefCon(cambios: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    if (estado) params.set("estado", estado);
    if (q) params.set("q", q);
    if (pageParam) params.set("page", pageParam);
    for (const [clave, valor] of Object.entries(cambios)) {
      if (valor === undefined) params.delete(clave);
      else params.set(clave, valor);
    }
    const texto = params.toString();
    return texto ? `/admin/pedidos?${texto}` : "/admin/pedidos";
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Pedidos</h1>

      <div className="flex flex-wrap gap-2">
        <Button asChild variant={!estado ? "secondary" : "ghost"} size="sm">
          <Link href={hrefCon({ estado: undefined, page: undefined })}>
            Todos
          </Link>
        </Button>
        {ESTADOS_FILTRO.map((e) => (
          <Button
            key={e}
            asChild
            variant={estado === e ? "secondary" : "ghost"}
            size="sm"
          >
            <Link href={hrefCon({ estado: e, page: undefined })}>
              {ETIQUETA_ESTADO_PEDIDO[e]}
            </Link>
          </Button>
        ))}
      </div>

      <form className="flex gap-2" action="/admin/pedidos">
        {estado && <input type="hidden" name="estado" value={estado} />}
        <Input
          name="q"
          placeholder="Buscar por nombre o email del cliente…"
          defaultValue={q ?? ""}
          className="max-w-sm"
        />
        <Button type="submit" variant="outline">
          Buscar
        </Button>
      </form>

      {!pedidos?.length ? (
        <p className="py-12 text-center text-muted-foreground">
          No hay pedidos que coincidan con el filtro.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left">
              <tr>
                <th className="p-3">Fecha</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Dirección</th>
                <th className="p-3">Despacho</th>
                <th className="p-3">Total</th>
                <th className="p-3">Receta</th>
                <th className="p-3">Estado</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {pedidos.map((p) => {
                const cliente = p.clientes as unknown as {
                  nombre: string;
                  email: string;
                  telefono: string;
                } | null;
                const dir = p.direcciones as unknown as {
                  calle: string;
                  numero: string | null;
                  comuna: string;
                } | null;
                return (
                  <tr key={p.id}>
                    <td className="p-3 whitespace-nowrap">
                      <Link
                        href={`/admin/pedidos/${p.id}`}
                        className="hover:underline"
                      >
                        {new Date(p.created_at).toLocaleString("es-CL")}
                      </Link>
                    </td>
                    <td className="p-3">
                      <div>{cliente?.nombre}</div>
                      <div className="text-xs text-muted-foreground">
                        {cliente?.email} · {cliente?.telefono}
                      </div>
                    </td>
                    <td className="p-3">
                      {dir ? `${dir.calle} ${dir.numero ?? ""}, ${dir.comuna}` : "—"}
                    </td>
                    <td className="p-3">{p.courier || "— sin asignar"}</td>
                    <td className="p-3 font-medium">{formatearPrecio(p.total)}</td>
                    <td className="p-3">
                      {p.requiere_receta ? <Badge variant="secondary">Sí</Badge> : "—"}
                    </td>
                    <td className="p-3">
                      <EstadoPedidoBadge estado={p.estado} />
                    </td>
                    <td className="p-3">
                      <CambiarEstadoPedido pedidoId={p.id} estadoActual={p.estado} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between">
        {page > 1 ? (
          <Button asChild variant="outline" size="sm">
            <Link href={hrefCon({ page: String(page - 1) })}>Anterior</Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Anterior
          </Button>
        )}
        <span className="text-sm text-muted-foreground">Página {page}</span>
        {(pedidos?.length ?? 0) >= PAGE_SIZE ? (
          <Button asChild variant="outline" size="sm">
            <Link href={hrefCon({ page: String(page + 1) })}>Siguiente</Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Siguiente
          </Button>
        )}
      </div>
    </div>
  );
}

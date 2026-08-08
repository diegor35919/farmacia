// Tarifa plana de despacho: partimos simple, solo Región Metropolitana, un
// único courier de referencia (Paket cobra exactamente esto para Santiago
// con retiro gratis y entrega el mismo día -- ver docs/PLAN-FARMACIA-ONLINE.md).
// Cuando haya zonas/tarifas distintas esto deja de ser una constante.
export const COSTO_DESPACHO_SANTIAGO = 3500;

// Las 52 comunas de la Región Metropolitana de Santiago.
export const COMUNAS_RM = [
  "Alhué",
  "Buin",
  "Calera de Tango",
  "Cerrillos",
  "Cerro Navia",
  "Colina",
  "Conchalí",
  "Curacaví",
  "El Bosque",
  "El Monte",
  "Estación Central",
  "Huechuraba",
  "Independencia",
  "Isla de Maipo",
  "La Cisterna",
  "La Florida",
  "La Granja",
  "La Pintana",
  "La Reina",
  "Lampa",
  "Las Condes",
  "Lo Barnechea",
  "Lo Espejo",
  "Lo Prado",
  "Macul",
  "Maipú",
  "María Pinto",
  "Melipilla",
  "Ñuñoa",
  "Padre Hurtado",
  "Paine",
  "Pedro Aguirre Cerda",
  "Peñaflor",
  "Peñalolén",
  "Pirque",
  "Providencia",
  "Pudahuel",
  "Puente Alto",
  "Quilicura",
  "Quinta Normal",
  "Recoleta",
  "Renca",
  "San Bernardo",
  "San Joaquín",
  "San José de Maipo",
  "San Miguel",
  "San Pedro",
  "San Ramón",
  "Santiago",
  "Talagante",
  "Tiltil",
  "Vitacura",
] as const;

const NORMALIZADAS = new Set(COMUNAS_RM.map(normalizar));

function normalizar(comuna: string): string {
  return comuna
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function esComunaRM(comuna: string): boolean {
  return NORMALIZADAS.has(normalizar(comuna));
}

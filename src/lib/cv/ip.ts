// En IPv6 cada equipo puede cambiar de dirección dentro de su bloque /64: se cuenta el bloque.
export function red(ip: string): string {
  const v4 = /(\d{1,3}(?:\.\d{1,3}){3})$/.exec(ip);
  if (v4) return v4[1];
  if (!ip.includes(":")) return ip;
  const [antes, despues] = ip.toLowerCase().split("::");
  const a = antes ? antes.split(":") : [];
  const b = despues ? despues.split(":") : [];
  const todo = despues === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b];
  return todo.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, "")).join(":");
}

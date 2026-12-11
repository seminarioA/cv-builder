import { Hoja } from "./hoja";

/** Marca del producto: la hoja y el nombre, con la empresa debajo cuando va grande. */
export function MarcaLeaf({ grande }: { grande?: boolean }) {
  return (
    <span className={grande ? "marca-leaf marca-leaf--grande" : "marca-leaf"}>
      <Hoja tamano={grande ? 44 : 28} grosor={grande ? 5 : 8} nervios={grande} />
      <span className="marca-leaf__texto">
        <strong>Leaf</strong>
        {grande && <small>Los Andes Labs</small>}
      </span>
    </span>
  );
}

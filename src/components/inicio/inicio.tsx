// Home de Leaf: qué es, cómo se usa y qué incluye. Quien tiene sesión no lo ve: entra directo a su CV.
import Link from "next/link";
import { MarcaLeaf } from "@/components/leaf/marca";
import { MAXIMO_SIN_CUENTA } from "@/lib/cv/cuota";
import { MuestraCV } from "./muestra-cv";
import e from "./inicio.module.css";

const PASOS = [
  ["Escribe tus datos", "Educación, habilidades y experiencia, con listas para elegir o espacio para escribir lo tuyo."],
  ["Mira tu hoja al instante", "La vista previa cambia mientras escribes y te avisa si algo no cabe en una página."],
  ["Descárgalo", "En Word para seguir editándolo, o en PDF para enviarlo."],
];

const FUNCIONES = [
  ["Formato Harvard", "Una columna, Times New Roman, fechas a la derecha y negro sobre blanco, en una sola hoja."],
  ["Word y PDF", "El Word se abre y se edita como cualquier documento; el PDF sale igual a la vista previa."],
  ["Listas que ayudan", "Empresas, universidades, cargos, habilidades y ciudades para elegir, y siempre puedes escribir otra."],
  ["Importa tu CV en Word", "Con una cuenta, subes el CV que ya tienes y Leaf rellena tus datos."],
  ["Guardado e historial", "Cada cambio queda guardado. Vuelve a cualquiera de los últimos 100, o deshaz y rehaz."],
  ["Compártelo con un enlace", "Un enlace de solo lectura para que cualquiera vea tu CV. Lo apagas cuando quieras."],
];

export function Inicio() {
  return (
    <div className={e.pagina}>
      <header className={e.barra}>
        <Link href="/" aria-label="Leaf, de Los Andes Labs">
          <MarcaLeaf />
        </Link>
        <nav className={e.acciones} aria-label="Cuenta">
          <Link href="/ingresar" className="boton-texto">
            Ingresar
          </Link>
          <Link href="/crear" className="boton boton--chico">
            Crear mi CV
          </Link>
        </nav>
      </header>

      <main>
        <section className={e.heroe}>
          <div className={e.heroeTexto}>
            <h1>Tu CV en formato Harvard, en una sola hoja.</h1>
            <p>
              Leaf arma tu currículum mientras escribes y lo descarga en Word o PDF. Sin plantillas que pelear ni diseños que
              desordenar.
            </p>
            <div className={e.botones}>
              <Link href="/crear" className="boton">
                Crear mi CV
              </Link>
              <Link href="/registro" className="boton boton--secundario">
                Crear cuenta
              </Link>
            </div>
            <p className={e.nota}>
              Sin cuenta puedes descargar hasta {MAXIMO_SIN_CUENTA} veces. Con cuenta, sin tope y con tus datos guardados.
            </p>
          </div>
          <MuestraCV />
        </section>

        <section className={e.seccion} aria-labelledby="como">
          <h2 id="como">Así se usa</h2>
          <ol className={e.pasos}>
            {PASOS.map(([titulo, texto], i) => (
              <li key={titulo}>
                <span className={e.numero} aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={e.seccion} aria-labelledby="incluye">
          <h2 id="incluye">Lo que incluye</h2>
          <ul className={e.funciones}>
            {FUNCIONES.map(([titulo, texto]) => (
              <li key={titulo}>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={e.cierre}>
          <h2>Tu próximo CV empieza en un minuto.</h2>
          <Link href="/crear" className="boton">
            Crear mi CV
          </Link>
        </section>
      </main>

      <footer className={e.pie}>
        <span>
          Leaf es un producto de <a href="https://losandeslabs.com">Los Andes Labs</a>.
        </span>
        <span className={e.pieEnlaces}>
          <Link href="/ingresar">Ingresar</Link>
          <Link href="/registro">Crear cuenta</Link>
        </span>
      </footer>
    </div>
  );
}

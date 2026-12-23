import { ComoFunciona } from "@/components/sections/ComoFunciona";
import { Galeria } from "@/components/sections/Galeria";
import { Hero } from "@/components/sections/Hero";
import { Newsletter } from "@/components/sections/Newsletter";
import { Recetarios } from "@/components/sections/Recetarios";
import { Resenas } from "@/components/sections/Resenas";
import { SobreMi } from "@/components/sections/SobreMi";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteSchema } from "@/components/seo/schema";
import { PageTransition } from "@/components/motion/PageTransition";

/**
 * Landing. Orden de superficies pensado para fusionar fondos:
 * crema → rosa → crema (goteo) → cobalto (goteo) → celeste → crema (goteo) → cobalto → pie.
 */
export default function Home() {
  return (
    <PageTransition>
      <JsonLd data={siteSchema()} />
      <main id="contenido">
        <Hero />
        <Recetarios />
        <Galeria />
        <ComoFunciona />
        <Resenas />
        <SobreMi />
        <Newsletter />
      </main>
    </PageTransition>
  );
}

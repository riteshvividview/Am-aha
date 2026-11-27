import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import MatkaStory from "@/components/sections/MatkaStory";
import MatkaPhotos from "@/components/sections/MatkaPhotos";
import TheSound from "@/components/sections/TheSound";
import Craft from "@/components/sections/Craft";
import Menu from "@/components/sections/Menu";
import Bar from "@/components/sections/Bar";
import Chapters from "@/components/sections/Chapters";
import Banquets from "@/components/sections/Banquets";
import InstagramWall from "@/components/sections/InstagramWall";

/** Running order: Matka overture (3D) → Matka in the flesh → the name → the method → menu → bar → outlets → banquets → press & Instagram. */
export default function Home() {
  return (
    <>
      <Nav />
      <main id="top">
        <MatkaStory />
        <MatkaPhotos />
        <TheSound />
        <Craft />
        <Menu />
        <Bar />
        <Chapters />
        <Banquets />
        <InstagramWall />
      </main>
      <Footer />
    </>
  );
}

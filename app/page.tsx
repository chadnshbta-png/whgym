import Preloader from "@/components/Preloader";
import Hud from "@/components/Hud";
import Menu from "@/components/Menu";
import Footer from "@/components/Footer";
import CinematicEngine from "@/components/CinematicEngine";
import Hero from "@/components/sections/Hero";
import Story from "@/components/sections/Story";
import Coaches from "@/components/sections/Coaches";
import Classes from "@/components/sections/Classes";
import Forge from "@/components/sections/Forge";
import Locations from "@/components/sections/Locations";
import Shop from "@/components/sections/Shop";
import Voucher from "@/components/sections/Voucher";
import Join from "@/components/sections/Join";

export default function Home() {
  return (
    <>
      <Preloader />
      <Hud />
      <Menu />

      <main id="top">
        <Hero />
        <Story />
        <Coaches />
        <Classes />
        <Forge />
        <Locations />
        <Shop />
        <Voucher />
        <Join />
      </main>

      <Footer />

      {/* boots Lenis + the scroll engine + the Three.js forge (client-only) */}
      <CinematicEngine />
    </>
  );
}

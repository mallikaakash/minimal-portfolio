import { Portfolio } from "@/components/sketchbook/Portfolio";
import { Sketchbook } from "@/components/sketchbook/Sketchbook";
import "@/components/sketchbook/portfolio.css";
export default function Home() {
  return (
    <Sketchbook mode="portfolio">
      <Portfolio />
    </Sketchbook>
  );
}

import "./style.css";
import "./simulation.css";
import "./story.css";
import "./phone.css";
import "./experience.css";
export const metadata = {
  title: "FertoBot · Smart Soil Intelligence | HexPrs",
  description:
    "Explore a solar-powered soil probe, monitor crops and control irrigation in a 3D farm simulation.",
  icons: { icon: "/assets/fertobot2.svg" },
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
import "./journey.css";

"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, MotionConfig } from "framer-motion";
import { Journey, Bridge } from "./Journey";
import { HeroMotion, Sky } from "./Story";
import { ArrowUpRight } from "lucide-react";
import { FarmProvider } from "./FarmState";
import { Expanded, Gallery } from "./Phone";
import Simulation from "./Simulation";
const quotes = [
  [
    "Rajesh Singh",
    "Punjab Farmer",
    "Fertobot cut our fertilizer costs by 35% this season. Works perfectly even during summer heat.",
  ],
  [
    "Priya Sharma",
    "Sugarcane Farmer",
    "The real-time moisture alerts saved my entire crop during the dry spell. Outstanding performance!",
  ],
  [
    "Vikram Patel",
    "Cotton Grower",
    "Build quality is excellent. Device works flawlessly even after the monsoon season.",
  ],
  [
    "Deepika Verma",
    "Agricultural Expert",
    "Data precision is at another level. This device should be in every farmer’s field.",
  ],
  [
    "Amit Kumar",
    "Rice Paddy Owner",
    "Water efficiency increased by 18%. This is a true game changer for small-scale farmers. Highly recommended!",
  ],
  [
    "Neha Gupta",
    "Modern Farmer",
    "Integration with all our existing systems is seamless. Now I can complete my farm work in half the time.",
  ],
];

export default function Page() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const [open, setOpen] = useState(false),
    video = useRef();
  useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <FarmProvider>
        <Expanded />
        <motion.div className="scrollLine" style={{ scaleX: progress }} />
        <header id="home">
          <nav>
            <a className="brand" href="#home">
              <img src="/assets/fertobot2.svg" alt="" />
              FertoBot
            </a>
            <div
              id="links"
              className={open ? "open" : ""}
              onClick={() => setOpen(false)}
            >
              <a href="#home">Home</a>
              <a href="https://www.hexprs.com/AboutUs">About Us</a>
              <a href="https://www.hexprs.com/Product">Product</a>
              <a href="#how">How It Works</a>
              <a href="#field">3D Demo</a>
              <a href="https://www.hexprs.com/Blogs">Blog</a>
            </div>
            <a className="btn" href="https://www.hexprs.com/Contacts">
              Book Now <span>↗</span>
            </a>
            <button
              id="menu"
              aria-label="Toggle menu"
              aria-controls="links"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? "×" : "☰"}
            </button>
          </nav>
          <h1>
            Know when to water.
            <br />
            See what’s moving<span className="dot">.</span>
          </h1>
          <p>
            FertoBot checks your soil, waters dry plots and sends photos
            <br className="wide" /> to your phone when people or animals pass.
          </p>
          <a className="btn cyan" href="#field">
            Try the 3D Field <ArrowUpRight size={19} />
          </a>{" "}
          <a
            className="btn movie"
            href="#demo"
            id="watch"
            onClick={() => video.current.play().catch(() => {})}
          >
            <i />
            Watch Video
          </a>
          <Sky />
          <motion.a
            className="follow"
            href="#how"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            Follow a day on the farm{" "}
            <motion.span
              animate={{ y: [-2, 2, -2] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              ↓
            </motion.span>
          </motion.a>
          <HeroMotion />
        </header>
        <main>
          <Journey />
          <Simulation />

          <Bridge variant="blueBridge">From the camera to your phone</Bridge>
          <section id="app">
            <small>FertoBot mobile app</small>
            <h2>Keep the farm in your pocket.</h2>
            <p>
              Review a crossing, compare the plots or switch on a sprinkler.
              This phone controls the same field you just explored.
            </p>
            <Gallery />
          </section>
          <div className="prototype">
            {" "}
            <motion.section
              id="demo"
              initial={{ y: 42, opacity: 0.25 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.75 }}
            >
              <div>
                <small>Field footage</small>
                <h2>Meet the probe behind the app.</h2>
                <p>
                  See the solar-powered prototype in the field. Its sensors read
                  moisture, temperature and nutrient levels close to the roots.
                </p>
                <ul>
                  <li>Nitrogen, phosphorus and potassium</li>
                  <li>On-device processing</li>
                  <li>Wireless updates to your phone</li>
                </ul>
                <a className="btn" href="https://www.hexprs.com/Product">
                  See Specs ↗
                </a>{" "}
                <a
                  className="download"
                  href="/assets/brochure.pdf"
                  download="FertoBot-brochure.pdf"
                >
                  Brochure ↓
                </a>
              </div>
              <video
                ref={video}
                controls
                playsInline
                preload="metadata"
                poster="/assets/Ferto_hero.webp"
                src="/assets/finalpoc.mp4"
                aria-label="How FertoBot works"
              ></video>
            </motion.section>
          </div>
          <section className="stories">
            <small>Farmer stories</small>
            <h2>In the words of growers.</h2>
            <p>
              Growers share how they use soil readings and moisture alerts in
              their daily routines.
            </p>
            <div className="grid" id="quotes">
              {quotes.map(([name, role, quote]) => (
                <motion.article
                  key={name}
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.44 }}
                >
                  <span aria-label="5 stars">★★★★★</span>
                  <p>“{quote}”</p>
                  <b>
                    {name}
                    <em>{role}</em>
                  </b>
                </motion.article>
              ))}
            </div>
            <a className="btn" href="https://www.hexprs.com/Contacts">
              Join Our Beta Program →
            </a>
          </section>
          <motion.section
            className="issues"
            initial={{ y: 42, opacity: 0.25 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.75 }}
          >
            <small>Common questions</small>
            <h2>How would it work on your farm?</h2>
            <details open>
              <summary>How do I know which plot needs water?</summary>Each probe
              reports its own moisture reading. Open Soil in the app to compare
              plots side by side and check the recent trend.
            </details>
            <details>
              <summary>Can I control irrigation myself?</summary>Yes. Switch
              individual zones on or off in Controls. In the demo, automatic
              irrigation starts below 30% moisture and stops at 45%. Actual
              targets depend on the crop and soil.
            </details>
            <details>
              <summary>What happens when someone enters a plot?</summary>In the
              simulation, a probe detects a person or animal crossing the path
              and saves a photo with its zone and time. Open the bell on the
              phone to review it.
            </details>
            <details>
              <summary>What can I learn before applying fertilizer?</summary>
              Review nitrogen, phosphorus and potassium alongside moisture, pH
              and electrical conductivity. Compare zones before planning where
              to apply inputs.
            </details>
            <details>
              <summary>Is the 3D farm connected to real devices?</summary>No.
              The demo models the probes, cameras and irrigation controls
              locally. Its data and snapshots reset when you reload.
            </details>
          </motion.section>
          <motion.section
            className="end"
            initial={{ y: 42, opacity: 0.25 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.75 }}
          >
            <h2>Bring FertoBot to your field.</h2>
            <a className="btn" href="https://www.hexprs.com/Contacts">
              Join Waitlist ↗
            </a>
          </motion.section>
        </main>
        <footer>
          <div>
            <h3>HexPrs.</h3>
            <p>
              Pioneering intelligent automation for the future of agriculture.
              Creators of FertoBot.
            </p>
          </div>
          <div>
            <b>Product</b>
            <a href="https://www.hexprs.com/Product">FertoBot Specs</a>
            <a href="/assets/brochure.pdf" download>
              Brochure
            </a>
          </div>
          <div>
            <b>Company</b>
            <a href="https://www.hexprs.com/AboutUs">About HexPrs</a>
            <a href="https://www.hexprs.com/mission">Our Mission</a>
            <a href="https://www.hexprs.com/Blogs">Blog</a>
            <a href="https://www.hexprs.com/Contacts">Contact Us</a>
          </div>
          <div>
            <b>Connect</b>
            <a href="https://wa.me/919217912448?text=Hi%20HexPrs%20team!%20I'd%20like%20to%20know%20more%20about%20FertoBot.">
              WhatsApp
            </a>
            <a href="https://www.linkedin.com/company/112402909/">LinkedIn</a>
            <a href="https://www.instagram.com/fertobot">Instagram</a>
            <a href="https://www.facebook.com/profile.php?id=61588170041240">
              Facebook
            </a>
          </div>
          <aside>
            © 2026 HexPrs LLP • All rights reserved. &nbsp;{" "}
            <a href="https://www.hexprs.com/">Terms</a> &nbsp;{" "}
            <a href="https://www.hexprs.com/">Privacy</a>
          </aside>
        </footer>
      </FarmProvider>
    </MotionConfig>
  );
}

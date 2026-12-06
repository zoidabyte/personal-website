import About from "./components/About";
import BackToTop from "./components/BackToTop";
import Ambient from "./components/Ambient";
import Contact from "./components/Contact";
import Credentials from "./components/Credentials";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Journey from "./components/Journey";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Wins from "./components/Wins";
import { site } from "./data/content";
import { useLenis } from "./hooks/useLenis";
import { useMagnetic } from "./hooks/useMagnetic";
import { useScrollMotion } from "./hooks/useScrollMotion";
import { useScrollSpy } from "./hooks/useScrollSpy";
import { useSwarmChoreography } from "./hooks/useSwarmChoreography";

export default function App() {
  // Order matters: Lenis first, so the others can hook into it.
  useLenis();
  useScrollMotion();
  useScrollSpy();
  useMagnetic();
  useSwarmChoreography();

  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      <Ambient />
      <canvas className="swarm-canvas" id="swarm" aria-hidden="true" />
      <Header />
      <div className="progress" aria-hidden="true" />
      <main id="top">
        <Hero />
        <About />
        <Journey />
        <Projects />
        <Skills />
        <Wins />
        <Credentials />
        <Contact />
      </main>
      <BackToTop />
      <footer className="site-footer"><p>&copy; {new Date().getFullYear()} {site.name}</p></footer>
    </>
  );
}

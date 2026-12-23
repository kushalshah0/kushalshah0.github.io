import { MotionConfig } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Ambient from './components/ui/Ambient';
import Footer from './components/layout/Footer';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Skills from './components/sections/Skills';
import Projects from './components/sections/Projects';
import Experience from './components/sections/Experience';
import Contact from './components/sections/Contact';

function App() {

  return (
    <MotionConfig reducedMotion="never">
      <div className="min-h-screen relative overflow-x-clip selection:bg-primary/25">

        <Ambient />
        <Navbar />

        <main className="relative z-10">
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Contact />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;

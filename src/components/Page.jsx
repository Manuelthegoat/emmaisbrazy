import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { toTop } from "../lib/scroll";
import Footer from "./Footer";

const ease = [0.76, 0, 0.24, 1];

// Wraps every route: two stacked curtains sweep over the old page, then lift off the new one.
export default function Page({ children }) {
  const reduce = useReducedMotion();
  useEffect(() => { toTop(); }, []);
  return (
    <>
      <motion.main
        initial={reduce ? false : { opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.7, delay: reduce ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] } }}
        exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
      >
        {children}
        <Footer />
      </motion.main>
      {!reduce && (
        <>
          <motion.div
            className="curtain curtain-a"
            initial={{ y: "0%" }}
            animate={{ y: "-100%", transition: { duration: 0.8, ease, delay: 0.15 } }}
            exit={{ y: "0%", transition: { duration: 0.55, ease, delay: 0.08 } }}
          />
          <motion.div
            className="curtain curtain-b"
            initial={{ y: "0%" }}
            animate={{ y: "-100%", transition: { duration: 0.8, ease, delay: 0.05 } }}
            exit={{ y: "0%", transition: { duration: 0.55, ease } }}
          >
            <span className="curtain-mark name-font">emmaisbrazy.</span>
          </motion.div>
        </>
      )}
    </>
  );
}

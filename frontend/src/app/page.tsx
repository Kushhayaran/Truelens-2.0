"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileImage,
  Fingerprint,
  Flame,
  Globe,
  HelpCircle,
  KeyRound,
  Landmark,
  Layers,
  Lock,
  Mail,
  Menu,
  MessageCircle,
  Mic,
  Minus,
  Newspaper,
  Plus,
  RotateCcw,
  ScanFace,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  UploadCloud,
  UserX,
  X,
  Zap,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Shared constants & helpers                                                */
/* -------------------------------------------------------------------------- */

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const IMG = {
  a: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80",
  b: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80",
  c: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=900&q=80",
  d: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80",
  e: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=80",
  f: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80",
  news: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=900&q=80",
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const viewport = { once: true, margin: "-100px" } as const;

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* -------------------------------------------------------------------------- */
/*  Small reusable pieces                                                     */
/* -------------------------------------------------------------------------- */

function CountUp({
  to,
  prefix = "",
  suffix = "",
  duration = 2,
}: {
  to: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => setVal(v),
    });
    return () => controls.stop();
  }, [inView, to, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {Math.round(val).toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

type MagneticProps = {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "light";
  className?: string;
  disabled?: boolean;
};

function MagneticButton({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled = false,
}: MagneticProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });
  const ix = useTransform(sx, (v) => v * 0.45);
  const iy = useTransform(sy, (v) => v * 0.45);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || disabled) return;
    x.set((e.clientX - (r.left + r.width / 2)) * 0.35);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const styles =
    variant === "primary"
      ? "bg-emerald-500 text-white shadow-[0_18px_40px_-12px_rgba(16,185,129,0.55)] hover:bg-emerald-600"
      : variant === "light"
      ? "bg-white text-emerald-700 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.35)]"
      : "bg-white/70 text-slate-700 ring-1 ring-slate-200 backdrop-blur hover:bg-white";

  return (
    <motion.button
      ref={ref}
      type="button"
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{ x: sx, y: sy }}
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      className={`group relative inline-flex items-center justify-center overflow-hidden rounded-full px-7 py-4 text-sm font-semibold tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${styles} ${className}`}
    >
      {variant === "primary" && (
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      )}
      <motion.span style={{ x: ix, y: iy }} className="relative z-10 inline-flex items-center gap-2">
        {children}
      </motion.span>
    </motion.button>
  );
}

function TiltCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 160, damping: 16 });
  const sry = useSpring(ry, { stiffness: 160, damping: 16 });
  const gx = useMotionValue(-300);
  const gy = useMotionValue(-300);
  const glow = useMotionTemplate`radial-gradient(260px circle at ${gx}px ${gy}px, rgba(16,185,129,0.16), transparent 70%)`;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 10);
    rx.set(-py * 10);
    gx.set(e.clientX - r.left);
    gy.set(e.clientY - r.top);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    gx.set(-300);
    gy.set(-300);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative overflow-hidden rounded-3xl border border-white bg-white/70 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.25)] backdrop-blur-xl ${className}`}
    >
      <motion.div className="pointer-events-none absolute inset-0" style={{ background: glow }} />
      <div className="relative">{children}</div>
    </motion.div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  sub,
  align = "center",
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: string;
  align?: "center" | "left";
}) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      className={`mx-auto max-w-3xl ${align === "center" ? "text-center" : "text-left"}`}
    >
      <motion.span
        variants={fadeUp}
        className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700"
      >
        <Sparkles className="h-3.5 w-3.5" />
        {eyebrow}
      </motion.span>
      <motion.h2
        variants={fadeUp}
        className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-slate-900 md:text-6xl"
      >
        {title}
      </motion.h2>
      {sub && (
        <motion.p variants={fadeUp} className="mt-5 text-lg leading-relaxed text-slate-500">
          {sub}
        </motion.p>
      )}
    </motion.div>
  );
}

function RevealWords({
  text,
  className = "",
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={`${w}-${i}`} className="mr-[0.25em] inline-block overflow-hidden pb-[0.14em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.08 }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Global chrome: progress bar, cursor glow, navbar                          */
/* -------------------------------------------------------------------------- */

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-emerald-300 via-emerald-500 to-teal-400"
    />
  );
}

function CursorGlow() {
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const sx = useSpring(x, { stiffness: 110, damping: 20, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 110, damping: 20, mass: 0.6 });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      x.set(e.clientX - 200);
      y.set(e.clientY - 200);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[1] hidden h-[400px] w-[400px] rounded-full md:block"
      style={{
        x: sx,
        y: sy,
        background: "radial-gradient(circle, rgba(16,185,129,0.13), transparent 65%)",
      }}
    />
  );
}

const NAV_LINKS = [
  { id: "awareness", label: "The Threat" },
  { id: "game", label: "Real or Fake" },
  { id: "verify", label: "Verify" },
  { id: "how", label: "How it works" },
  { id: "faq", label: "FAQ" },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (v) => {
    setScrolled(v > 40);
    let current = "";
    for (const l of NAV_LINKS) {
      const el = document.getElementById(l.id);
      if (el && el.getBoundingClientRect().top <= 160) current = l.id;
    }
    setActive(current);
  });

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
        className="fixed left-0 right-0 top-0 z-[60] flex justify-center px-4 pt-4"
      >
        <motion.nav
          animate={{
            paddingTop: scrolled ? 8 : 14,
            paddingBottom: scrolled ? 8 : 14,
            maxWidth: scrolled ? 860 : 1120,
          }}
          transition={{ type: "spring", stiffness: 200, damping: 26 }}
          className={`flex w-full items-center justify-between rounded-full border px-4 pl-6 transition-all duration-500 md:px-3 md:pl-6 ${
            scrolled
              ? "border-white/80 bg-white/70 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.25)] backdrop-blur-2xl"
              : "border-transparent bg-white/20 backdrop-blur-sm"
          }`}
        >
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5"
          >
            <motion.span
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.8, ease: EASE }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/30"
            >
              <ScanFace className="h-5 w-5" />
            </motion.span>
            <span className="text-lg font-semibold tracking-tight text-slate-900">Truelens</span>
          </button>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => scrollToId(l.id)}
                  className="relative rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
                >
                  {active === l.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-emerald-100/80"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative">{l.label}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={() => scrollToId("verify")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="hidden rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white md:inline-flex"
            >
              Verify now
            </motion.button>
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setOpen((o) => !o)}
              className="mr-1 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-slate-700 ring-1 ring-slate-200 md:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </motion.nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.97 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="fixed left-4 right-4 top-[84px] z-[59] rounded-3xl border border-white bg-white/90 p-4 shadow-2xl backdrop-blur-2xl md:hidden"
          >
            {NAV_LINKS.map((l, i) => (
              <motion.button
                key={l.id}
                type="button"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => {
                  setOpen(false);
                  scrollToId(l.id);
                }}
                className="flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-left text-base font-medium text-slate-700 hover:bg-emerald-50"
              >
                {l.label}
                <ArrowRight className="h-4 w-4 text-emerald-500" />
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  1. HERO                                                                   */
/* -------------------------------------------------------------------------- */

function ParallaxLayer({
  mx,
  my,
  depth,
  className = "",
  children,
}: {
  mx: MotionValue<number>;
  my: MotionValue<number>;
  depth: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const x = useTransform(mx, [-0.5, 0.5], [-depth, depth]);
  const y = useTransform(my, [-0.5, 0.5], [-depth, depth]);
  return (
    <motion.div style={{ x, y }} className={className}>
      {children}
    </motion.div>
  );
}

const ORBS = [
  { size: 520, left: "-8%", top: "-10%", color: "rgba(52,211,153,0.35)", dur: 14, depth: 40 },
  { size: 440, left: "68%", top: "-6%", color: "rgba(45,212,191,0.28)", dur: 17, depth: 60 },
  { size: 360, left: "40%", top: "52%", color: "rgba(167,243,208,0.45)", dur: 12, depth: 30 },
  { size: 260, left: "5%", top: "62%", color: "rgba(110,231,183,0.32)", dur: 10, depth: 80 },
];

type ShapeKind = "ring" | "square" | "tri" | "dot";
const SHAPES: { kind: ShapeKind; size: number; left: string; top: string; dur: number; delay: number }[] = [
  { kind: "ring", size: 96, left: "9%", top: "26%", dur: 7, delay: 0 },
  { kind: "square", size: 62, left: "86%", top: "22%", dur: 8, delay: 0.6 },
  { kind: "tri", size: 70, left: "78%", top: "62%", dur: 9, delay: 1.1 },
  { kind: "dot", size: 54, left: "16%", top: "70%", dur: 6, delay: 0.3 },
  { kind: "ring", size: 44, left: "92%", top: "46%", dur: 7.5, delay: 1.4 },
  { kind: "square", size: 38, left: "4%", top: "48%", dur: 6.5, delay: 0.9 },
  { kind: "dot", size: 28, left: "62%", top: "12%", dur: 5.5, delay: 0.2 },
];

function FloatingShape({
  kind,
  size,
  left,
  top,
  dur,
  delay,
}: (typeof SHAPES)[number]) {
  const inner =
    kind === "ring" ? (
      <div
        style={{ width: size, height: size }}
        className="rounded-full border-[3px] border-emerald-300/70 bg-white/20 backdrop-blur-sm"
      />
    ) : kind === "square" ? (
      <div
        style={{ width: size, height: size }}
        className="rotate-12 rounded-2xl border border-white bg-white/70 shadow-[0_18px_40px_-14px_rgba(16,185,129,0.4)] backdrop-blur-md"
      />
    ) : kind === "tri" ? (
      <div
        style={{
          width: size,
          height: size,
          clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)",
        }}
        className="bg-gradient-to-br from-emerald-200 to-teal-300 opacity-80"
      />
    ) : (
      <div
        style={{ width: size, height: size }}
        className="rounded-full bg-gradient-to-br from-emerald-200 via-emerald-400 to-teal-500 shadow-[0_14px_30px_-8px_rgba(16,185,129,0.6)]"
      />
    );

  return (
    <motion.div
      className="absolute z-[2] hidden md:block"
      style={{ left, top }}
      animate={{ y: [0, -26, 0], rotate: [0, 8, 0] }}
      transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <motion.div
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={0.5}
        dragTransition={{ bounceStiffness: 220, bounceDamping: 12 }}
        whileHover={{ scale: 1.15 }}
        whileDrag={{ scale: 1.25, cursor: "grabbing" }}
        className="cursor-grab"
      >
        {inner}
      </motion.div>
    </motion.div>
  );
}

function ScanPreviewCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 80, rotateX: 18 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 1.2, ease: EASE, delay: 1.1 }}
      style={{ transformPerspective: 1200 }}
      className="relative mx-auto mt-20 w-full max-w-4xl"
    >
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="relative overflow-hidden rounded-[2rem] border border-white bg-white/70 p-3 shadow-[0_50px_100px_-40px_rgba(15,23,42,0.35)] backdrop-blur-2xl"
      >
        <div className="relative grid gap-3 md:grid-cols-[1.2fr_1fr]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-slate-200">
            <img src={IMG.c} alt="Portrait being verified" className="h-full w-full object-cover" />
            <motion.div
              className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-emerald-300/40 to-transparent"
              animate={{ top: ["-20%", "100%"] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              className="absolute inset-x-0 h-[2px] bg-emerald-400 shadow-[0_0_20px_4px_rgba(52,211,153,0.8)]"
              animate={{ top: ["0%", "100%"] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
            />
            {["left-4 top-4 border-l-2 border-t-2", "right-4 top-4 border-r-2 border-t-2", "bottom-4 left-4 border-b-2 border-l-2", "bottom-4 right-4 border-b-2 border-r-2"].map(
              (c) => (
                <span key={c} className={`absolute h-7 w-7 rounded-sm border-emerald-400 ${c}`} />
              )
            )}
          </div>

          <div className="flex flex-col justify-between rounded-3xl bg-slate-50/80 p-6">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
                Live verification
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">Looks genuine.</p>
              <p className="mt-1 text-sm text-slate-500">No signs of editing or synthetic faces.</p>
            </div>
            <div className="mt-6 space-y-4">
              {[
                { l: "Natural skin detail", v: 98 },
                { l: "Consistent lighting", v: 96 },
                { l: "Untouched edges", v: 99 },
              ].map((r, i) => (
                <div key={r.l}>
                  <div className="mb-1.5 flex justify-between text-xs font-medium text-slate-500">
                    <span>{r.l}</span>
                    <span>{r.v}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200/80">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${r.v}%` }}
                      transition={{ duration: 1.4, ease: EASE, delay: 1.8 + i * 0.2 }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-300 to-emerald-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <motion.div
          animate={{ y: [0, -10, 0], rotate: [-3, 2, -3] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-4 top-10 hidden items-center gap-2 rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-xl md:flex"
        >
          <BadgeCheck className="h-5 w-5 text-emerald-500" />
          <span className="text-sm font-semibold text-slate-800">Authentic</span>
        </motion.div>
        <motion.div
          animate={{ y: [0, 12, 0], rotate: [3, -2, 3] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="absolute -right-4 bottom-14 hidden items-center gap-2 rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-xl md:flex"
        >
          <Lock className="h-5 w-5 text-emerald-500" />
          <span className="text-sm font-semibold text-slate-800">Checked locally</span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const orbScroll = useTransform(scrollYProgress, [0, 1], [0, -120]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 18 });
  const smy = useSpring(my, { stiffness: 60, damping: 18 });

  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    mx.set(e.clientX / window.innerWidth - 0.5);
    my.set(e.clientY / window.innerHeight - 0.5);
  };

  return (
    <section
      ref={ref}
      id="top"
      onMouseMove={onMove}
      className="relative overflow-hidden px-6 pb-32 pt-40 md:pt-48"
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.18) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at center top, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at center top, black 30%, transparent 75%)",
        }}
      />

      <motion.div style={{ y: orbScroll }} className="pointer-events-none absolute inset-0">
        {ORBS.map((o, i) => (
          <ParallaxLayer
            key={i}
            mx={smx}
            my={smy}
            depth={o.depth}
            className="absolute"
          >
            <motion.div
              className="absolute rounded-full blur-3xl"
              style={{ width: o.size, height: o.size, left: o.left, top: o.top, background: o.color }}
              animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.12, 0.95, 1] }}
              transition={{ duration: o.dur, repeat: Infinity, ease: "easeInOut" }}
            />
          </ParallaxLayer>
        ))}
      </motion.div>

      {SHAPES.map((s, i) => (
        <FloatingShape key={i} {...s} />
      ))}

      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="relative z-10 mx-auto max-w-5xl text-center">
        {/* Option 4: The Truelens Pulse */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 flex justify-center items-center">
          {[0, 1, 2, 3].map((ring) => (
            <motion.div
              key={ring}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 4, opacity: [0, 0.15, 0] }}
              transition={{
                duration: 10,
                repeat: Infinity,
                delay: ring * 2.5,
                ease: "linear",
              }}
              className="absolute w-[400px] h-[400px] rounded-full border-[1.5px] border-emerald-500/40"
            />
          ))}
        </div>

        <h1 className="mt-10 text-5xl font-semibold leading-[1.02] tracking-tight text-slate-900 sm:text-6xl md:text-8xl">
          <RevealWords text="The ultimate guardian of" delay={0.5} />
          <br />
          <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 bg-clip-text text-transparent">
            <RevealWords text="digital truth." delay={0.95} />
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 1.3 }}
          className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-slate-500 md:text-xl"
        >
          In a world where seeing is no longer believing, Truelens tells you what is real &mdash; using AI deepfake detection.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 1.5 }}
          className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <MagneticButton onClick={() => scrollToId("verify")}>
            Verify an image <ArrowRight className="h-4 w-4" />
          </MagneticButton>
          <MagneticButton variant="ghost" onClick={() => scrollToId("how")}>
            See how it works
          </MagneticButton>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.9, duration: 1 }}
          className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm text-slate-400"
        >
          {[
            { i: ShieldCheck, t: "Privacy first" },
            { i: Zap, t: "Results in seconds" },
            { i: Lock, t: "Local AI analysis" },
          ].map(({ i: Icon, t }) => (
            <motion.span key={t} whileHover={{ y: -3, color: "#059669" }} className="inline-flex items-center gap-2">
              <Icon className="h-4 w-4 text-emerald-500" />
              {t}
            </motion.span>
          ))}
        </motion.div>
      </motion.div>

      <ScanPreviewCard />
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  2a. AWARENESS                                                             */
/* -------------------------------------------------------------------------- */

const IMPACTS = [
  {
    icon: Newspaper,
    title: "Misinformation",
    text: "Fabricated clips and photos can sway opinions before anyone has time to fact-check them.",
    stat: { to: 70, suffix: "%", label: "more likely to be shared than the truth*" },
  },
  {
    icon: UserX,
    title: "Identity Theft",
    text: "Your face and voice can be borrowed to open accounts, trick friends, or impersonate you online.",
    stat: null,
  },
  {
    icon: Banknote,
    title: "Financial Fraud",
    text: "Fake video calls from “executives” have convinced staff to wire enormous sums in minutes.",
    stat: { to: 25, prefix: "$", suffix: "M", label: "lost in one impersonation case*" },
  },
  {
    icon: Mic,
    title: "Voice Cloning",
    text: "A short voice note is enough to create a convincing copy used in emergency-scam phone calls.",
    stat: { to: 3, suffix: "s", label: "of audio can be enough to mimic a voice*" },
  },
  {
    icon: Landmark,
    title: "Democratic Harm",
    text: "Synthetic speeches and staged scandals erode trust in elections, courts and public institutions.",
    stat: null,
  },
  {
    icon: Flame,
    title: "Reputation Damage",
    text: "A single fabricated image can follow a person for years, long after it has been debunked.",
    stat: null,
  },
];

function Awareness() {
  return (
    <section id="awareness" className="relative px-6 py-32 md:py-44">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="The Threat"
          title={
            <>
              When anything can be faked, <span className="text-emerald-500">trust</span> becomes priceless.
            </>
          }
          sub="Deepfakes are no longer science fiction. They touch news, money, relationships and reputation — and they are getting harder to spot every month."
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mt-20 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {IMPACTS.map((it) => {
            const Icon = it.icon;
            return (
              <motion.div key={it.title} variants={fadeUp}>
                <TiltCard className="group h-full p-8">
                  <motion.div
                    whileHover={{ rotate: [0, -8, 8, 0], scale: 1.1 }}
                    transition={{ duration: 0.6 }}
                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600 ring-1 ring-emerald-200/70"
                  >
                    <Icon className="h-7 w-7" />
                  </motion.div>
                  <h3 className="mt-6 text-2xl font-semibold tracking-tight text-slate-900">{it.title}</h3>
                  <p className="mt-3 leading-relaxed text-slate-500">{it.text}</p>
                  {it.stat ? (
                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <div className="text-5xl font-semibold tracking-tight text-emerald-600">
                        <CountUp to={it.stat.to} prefix={it.stat.prefix ?? ""} suffix={it.stat.suffix} />
                      </div>
                      <div className="mt-1 text-sm text-slate-400">{it.stat.label}</div>
                    </div>
                  ) : null}
                </TiltCard>
              </motion.div>
            );
          })}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={viewport}
          transition={{ delay: 0.4 }}
          className="mx-auto mt-10 max-w-2xl text-center text-xs text-slate-400"
        >
          *Figures drawn from published research and press reports (MIT, 2018; Hong Kong police, 2024; industry
          surveys). Shown for illustration.
        </motion.p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  2b. REAL vs FAKE: flip cards + micro-game                                 */
/* -------------------------------------------------------------------------- */

const FLIPS = [
  {
    img: IMG.a,
    verdict: "Real",
    real: true,
    title: "Candid portrait",
    tell: "Fine pores, uneven natural light and sharp stray hairs are hallmarks of a real camera capture.",
  },
  {
    img: IMG.b,
    verdict: "Synthetic",
    real: false,
    title: "“Executive” headshot",
    tell: "Waxy skin, a blurred collar edge and mismatched ear detail often reveal a generated face.",
  },
  {
    img: IMG.e,
    verdict: "Edited",
    real: false,
    title: "Smiling selfie",
    tell: "Teeth that blend together and a warped background line suggest the face was swapped in.",
  },
];

function FlipCard({ item, index }: { item: (typeof FLIPS)[number]; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const lastType = useRef<string>("mouse");

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: 0.8, ease: EASE, delay: index * 0.15 }}
      className="h-[420px] [perspective:1400px]"
      onPointerDown={(e) => {
        lastType.current = e.pointerType;
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setFlipped(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setFlipped(false);
      }}
      onClick={() => {
        if (lastType.current !== "mouse") setFlipped((f) => !f);
      }}
    >
      <motion.div
        className="relative h-full w-full cursor-pointer"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 80, damping: 14 }}
      >
        <div
          className="absolute inset-0 overflow-hidden rounded-[2rem] border border-white bg-slate-200 shadow-[0_30px_70px_-30px_rgba(15,23,42,0.4)]"
          style={{ backfaceVisibility: "hidden" }}
        >
          <img src={item.img} alt={item.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
            <p className="text-xl font-semibold">{item.title}</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-white/80">
              <Eye className="h-4 w-4" /> Hover or tap to reveal the truth
            </p>
          </div>
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute right-5 top-5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700 backdrop-blur"
          >
            Real or fake?
          </motion.div>
        </div>

        <div
          className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[2rem] border p-8 shadow-[0_30px_70px_-30px_rgba(15,23,42,0.4)] ${
            item.real ? "border-emerald-200 bg-gradient-to-br from-emerald-50 to-white" : "border-rose-200 bg-gradient-to-br from-rose-50 to-white"
          }`}
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div>
            <div
              className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${
                item.real ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
              }`}
            >
              {item.real ? <CheckCircle2 className="h-7 w-7" /> : <EyeOff className="h-7 w-7" />}
            </div>
            <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">The truth</p>
            <p className={`mt-1 text-5xl font-semibold tracking-tight ${item.real ? "text-emerald-600" : "text-rose-500"}`}>
              {item.verdict}
            </p>
            <p className="mt-5 leading-relaxed text-slate-600">{item.tell}</p>
          </div>
          <p className="text-xs text-slate-400">Illustrative example using a stock photo.</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

const ROUNDS = [
  {
    img: IMG.d,
    fake: false,
    prompt: "A profile photo attached to a freelance job application.",
    tell: "Natural skin texture, soft shadows and consistent stubble detail point to a genuine capture.",
  },
  {
    img: IMG.f,
    fake: true,
    prompt: "A “CEO” photo sent with an urgent request to move company funds.",
    tell: "Over-smooth skin and a flat, too-perfect background blur are common signs of a generated face.",
  },
  {
    img: IMG.c,
    fake: false,
    prompt: "A portrait posted by a local community group.",
    tell: "Realistic hair strands, uneven light and natural catchlights in the eyes suggest authenticity.",
  },
  {
    img: IMG.b,
    fake: true,
    prompt: "A viral “whistle-blower” photo with no source or date.",
    tell: "Unclear origin plus a smudged shirt collar edge is a classic recipe for manipulated media.",
  },
  {
    img: IMG.a,
    fake: false,
    prompt: "A byline picture on a respected news site.",
    tell: "Fine, irregular details and believable lighting suggest a real photograph.",
  },
];

function SpotTheFake() {
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const round = ROUNDS[i];
  const answered = choice !== null;
  const correct = answered && choice === round.fake;

  const guess = (isFake: boolean) => {
    if (answered) return;
    setChoice(isFake);
    if (isFake === round.fake) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
  };

  const next = () => {
    if (i + 1 >= ROUNDS.length) {
      setFinished(true);
    } else {
      setI((n) => n + 1);
      setChoice(null);
    }
  };

  const restart = () => {
    setI(0);
    setChoice(null);
    setScore(0);
    setStreak(0);
    setFinished(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: 0.9, ease: EASE }}
      className="mx-auto mt-28 max-w-5xl overflow-hidden rounded-[2.5rem] border border-white bg-white/70 p-4 shadow-[0_50px_100px_-50px_rgba(15,23,42,0.35)] backdrop-blur-xl md:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 px-3 pt-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-600">Mini game</p>
          <h3 className="text-2xl font-semibold tracking-tight text-slate-900">Spot the fake</h3>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-sm font-medium text-slate-600">
            <Trophy className="h-4 w-4 text-emerald-500" /> {score}/{ROUNDS.length}
          </span>
          <motion.span
            key={streak}
            initial={{ scale: 1.4 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-sm font-medium text-amber-600"
          >
            <Flame className="h-4 w-4" /> {streak} streak
          </motion.span>
        </div>
      </div>

      <div className="mb-5 flex gap-1.5 px-3">
        {ROUNDS.map((_, n) => (
          <motion.div
            key={n}
            animate={{
              backgroundColor: n < i || (n === i && answered) ? "#10b981" : "#e2e8f0",
              scaleY: n === i ? 1.6 : 1,
            }}
            className="h-1.5 flex-1 rounded-full"
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {!finished ? (
          <motion.div
            key={`round-${i}`}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="grid gap-5 md:grid-cols-2"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-slate-200">
              <img src={round.img} alt="Round subject" className="h-full w-full object-cover" />
              <AnimatePresence>
                {answered && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={`absolute inset-0 flex items-center justify-center ${
                      correct ? "bg-emerald-500/30" : "bg-rose-500/30"
                    } backdrop-blur-[2px]`}
                  >
                    <motion.div
                      initial={{ scale: 0, rotate: -40 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 15 }}
                      className={`flex h-24 w-24 items-center justify-center rounded-full text-white shadow-2xl ${
                        correct ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                    >
                      {correct ? <Check className="h-12 w-12" /> : <X className="h-12 w-12" />}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-col justify-between rounded-3xl bg-slate-50/80 p-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Round {i + 1} of {ROUNDS.length}
                </p>
                <p className="mt-3 text-2xl font-medium leading-snug tracking-tight text-slate-800">{round.prompt}</p>
                <p className="mt-3 text-slate-500">Does this image look genuine, or was it generated or edited?</p>
              </div>

              <div className="mt-8">
                <AnimatePresence mode="wait">
                  {!answered ? (
                    <motion.div
                      key="buttons"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="grid grid-cols-2 gap-3"
                    >
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.04, y: -3 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => guess(false)}
                        className="flex items-center justify-center gap-2 rounded-2xl bg-white py-4 font-semibold text-emerald-700 shadow-md ring-1 ring-emerald-200 hover:bg-emerald-50"
                      >
                        <CheckCircle2 className="h-5 w-5" /> Real
                      </motion.button>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.04, y: -3 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => guess(true)}
                        className="flex items-center justify-center gap-2 rounded-2xl bg-white py-4 font-semibold text-rose-600 shadow-md ring-1 ring-rose-200 hover:bg-rose-50"
                      >
                        <EyeOff className="h-5 w-5" /> Fake
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="explain"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                    >
                      <p className={`text-lg font-semibold ${correct ? "text-emerald-600" : "text-rose-500"}`}>
                        {correct ? "Sharp eyes!" : "Not quite."} This one is {round.fake ? "fake" : "real"}.
                      </p>
                      <p className="mt-2 leading-relaxed text-slate-600">{round.tell}</p>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={next}
                        className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white"
                      >
                        {i + 1 >= ROUNDS.length ? "See my result" : "Next round"} <ArrowRight className="h-4 w-4" />
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="flex flex-col items-center rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-6 py-16 text-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 12 }}
              className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 text-white shadow-2xl shadow-emerald-500/40"
            >
              <Trophy className="h-12 w-12" />
            </motion.div>
            <p className="mt-8 text-6xl font-semibold tracking-tight text-slate-900">
              {score}/{ROUNDS.length}
            </p>
            <p className="mt-3 max-w-md text-lg text-slate-500">
              {score >= 4
                ? "Impressive instincts. Even so, the best fakes fool experts — a second opinion from Truelens never hurts."
                : score >= 2
                ? "A solid start. Deepfakes are designed to fool the eye, which is why tools like Truelens exist."
                : "Don’t worry — that is exactly why human eyes alone are not enough anymore."}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <MagneticButton variant="ghost" onClick={restart}>
                <RotateCcw className="h-4 w-4" /> Play again
              </MagneticButton>
              <MagneticButton onClick={() => scrollToId("verify")}>
                Try real verification <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="mt-4 text-center text-xs text-slate-400">
        Educational exercise with stock photos — scenarios are illustrative.
      </p>
    </motion.div>
  );
}

function RealVsFake() {
  return (
    <section id="game" className="relative overflow-hidden bg-white/60 px-6 py-32 md:py-44">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-emerald-100/50 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Real or Fake"
          title={
            <>
              Can you tell what is <span className="text-emerald-500">genuine?</span>
            </>
          }
          sub="Hover over a card to reveal the truth behind the image, then test your instincts in a quick game."
        />
        <div className="mt-20 grid gap-8 md:grid-cols-3">
          {FLIPS.map((f, i) => (
            <FlipCard key={f.title} item={f} index={i} />
          ))}
        </div>
        <SpotTheFake />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. VERIFICATION DASHBOARD                                                 */
/* -------------------------------------------------------------------------- */

const HOTSPOTS = [
  { x: 36, y: 40, r: 16, label: "Eye reflections" },
  { x: 64, y: 40, r: 16, label: "Eye reflections" },
  { x: 50, y: 66, r: 18, label: "Mouth edges" },
  { x: 50, y: 18, r: 20, label: "Hairline blend" },
  { x: 24, y: 58, r: 15, label: "Jawline softness" },
];

function HeatmapSlider({ src }: { src: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);

  const update = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const p = ((clientX - r.left) / r.width) * 100;
    setPos(Math.min(100, Math.max(0, p)));
  };

  const heat = HOTSPOTS.map(
    (h) =>
      `radial-gradient(circle at ${h.x}% ${h.y}%, rgba(239,68,68,0.85) 0%, rgba(249,115,22,0.6) ${h.r * 0.45}%, rgba(250,204,21,0.38) ${h.r * 0.85}%, transparent ${h.r * 1.4}%)`
  ).join(",");

  return (
    <div className="relative">
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label="Compare original and heatmap"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 4));
          if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 4));
        }}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          setDragging(true);
          update(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) update(e.clientX);
        }}
        onPointerUp={(e) => {
          (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
          setDragging(false);
        }}
        style={{ touchAction: "pan-y" }}
        className="relative aspect-[4/5] w-full cursor-ew-resize select-none overflow-hidden rounded-3xl bg-slate-200 shadow-inner outline-none ring-emerald-300 focus-visible:ring-4"
      >
        <img src={src} alt="Original" draggable={false} className="absolute inset-0 h-full w-full object-cover" />

        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
          <img
            src={src}
            alt="Heatmap view"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ filter: "grayscale(0.8) contrast(1.15) brightness(0.9)" }}
          />
          <div className="absolute inset-0" style={{ backgroundImage: heat, mixBlendMode: "normal", opacity: 0.9 }} />
          {HOTSPOTS.filter((h, idx, arr) => arr.findIndex((o) => o.label === h.label) === idx).map((h) => (
            <motion.div
              key={h.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${h.x}%`, top: `${h.y}%` }}
            >
              <motion.span
                animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0, 0.8] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-white"
              />
              <span className="relative block h-3 w-3 rounded-full bg-white shadow-lg" />
              <span className="absolute left-5 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-slate-700 shadow">
                {h.label}
              </span>
            </motion.div>
          ))}
        </div>

        <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-slate-700 backdrop-blur">
          Original
        </span>
        <span className="absolute right-4 top-4 rounded-full bg-rose-500/90 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
          Thermal view
        </span>

        <div className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_20px_rgba(255,255,255,0.9)]" style={{ left: `${pos}%` }}>
          <motion.div
            animate={{ scale: dragging ? 1.2 : 1 }}
            whileHover={{ scale: 1.15 }}
            className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-emerald-600 shadow-xl ring-4 ring-emerald-200/60"
          >
            <ArrowRight className="absolute right-1.5 h-3.5 w-3.5" />
            <ArrowRight className="absolute left-1.5 h-3.5 w-3.5 rotate-180" />
          </motion.div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">
        Drag the handle to compare. Warmer colours mark areas that would look edited. (Demonstration overlay)
      </p>
    </div>
  );
}

const STEPS = [
  { icon: ScanFace, title: "Analyzing facial artifacts", desc: "Studying skin texture, lighting and fine edges" },
  { icon: Layers, title: "Scanning for hidden edits", desc: "Looking for stitched, smoothed or regenerated pixels" },
  { icon: Fingerprint, title: "Matching trusted patterns", desc: "Comparing against natural camera signatures" },
  { icon: KeyRound, title: "Scoring authenticity", desc: "Running the trained ResNet18 model" },
  { icon: Lock, title: "Finalizing verdict", desc: "Preparing the confidence score" },
];

type Certificate = { id: string; issued: string; name: string; size: string; confidence: string; isFake: boolean };

function SuccessState({ cert, onReset }: { cert: Certificate; onReset: () => void }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cert.id).catch(() => undefined);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const download = () => {
    const text = [
      "TRUELENS DETECTION REPORT",
      "---------------------------------",
      `Report ID      : ${cert.id}`,
      `Analyzed       : ${cert.issued}`,
      `Image          : ${cert.name} (${cert.size})`,
      `Verdict        : ${cert.isFake ? "FAKE - Manipulation detected" : "Authentic - no manipulation detected"}`,
      `Confidence     : ${cert.confidence}`,
      "",
      "Analyzed locally via PyTorch ResNet18 inference.",
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `truelens-${cert.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="grid items-center gap-10 md:grid-cols-[0.8fr_1.2fr]"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-44 w-44 items-center justify-center">
          {[0, 1, 2].map((r) => (
            <motion.span
              key={r}
              className={`absolute inset-0 rounded-full border-2 ${cert.isFake ? "border-rose-400" : "border-emerald-400"}`}
              animate={{ scale: [0.7, 1.6], opacity: [0.7, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: r * 0.8, ease: "easeOut" }}
            />
          ))}
          <motion.div
            initial={{ scale: 0, rotate: -120 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 12 }}
            className={`relative flex h-28 w-28 items-center justify-center rounded-full shadow-[0_20px_60px_-10px_rgba(0,0,0,0.3)] ${
              cert.isFake
                ? "bg-gradient-to-br from-rose-400 to-rose-600 shadow-rose-500/50"
                : "bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-500/50"
            }`}
          >
            <motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 1.8, repeat: Infinity }}>
              {cert.isFake ? (
                <X className="h-14 w-14 text-white" />
              ) : (
                <svg viewBox="0 0 24 24" className="h-14 w-14" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                  <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }} />
                </svg>
              )}
            </motion.div>
          </motion.div>
        </div>
        <h3 className="mt-6 text-3xl font-semibold tracking-tight text-slate-900">
          {cert.isFake ? "Manipulation Detected" : "Verified authentic"}
        </h3>
        <p className="mt-2 max-w-xs text-slate-500">
          {cert.isFake
            ? "High probability of synthetic generation or deepfake editing found."
            : "No strong signs of manipulation were found."}
        </p>
        <button
          type="button"
          onClick={onReset}
          className={`mt-6 inline-flex items-center gap-2 text-sm font-semibold ${
            cert.isFake ? "text-rose-600 hover:text-rose-700" : "text-emerald-600 hover:text-emerald-700"
          }`}
        >
          <RotateCcw className="h-4 w-4" /> Verify another image
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, rotate: 3, y: 30 }}
        animate={{ opacity: 1, rotate: 0, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
        whileHover={{ rotate: -0.6, y: -4 }}
        className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-[0_40px_80px_-40px_rgba(15,23,42,0.35)]"
      >
        <div className={`absolute -right-10 -top-10 h-40 w-40 rounded-full blur-2xl ${cert.isFake ? "bg-rose-100/70" : "bg-emerald-100/70"}`} />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <div className={`flex items-center gap-2 ${cert.isFake ? "text-rose-600" : "text-emerald-600"}`}>
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em]">Truelens</span>
            </div>
            <h4 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">Detection Report</h4>
          </div>
        </div>

        <div className="relative my-6 border-t-2 border-dashed border-slate-200" />

        <dl className="relative space-y-4 text-sm">
          {[
            ["Report ID", cert.id],
            ["Analyzed", cert.issued],
            ["Image", `${cert.name} · ${cert.size}`],
            ["Result", cert.isFake ? "Fake — manipulation detected" : "Authentic — no manipulation found"],
            ["Confidence", cert.confidence],
          ].map(([k, v], n) => (
            <motion.div
              key={k}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + n * 0.08 }}
              className="flex items-baseline justify-between gap-4"
            >
              <dt className="text-slate-400">{k}</dt>
              <dd className={`text-right font-medium ${k === "Result" && cert.isFake ? "text-rose-600 font-bold" : "text-slate-800"}`}>
                {v}
              </dd>
            </motion.div>
          ))}
        </dl>

        <div className="relative mt-8 flex flex-wrap gap-3">
          <motion.button type="button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }} onClick={download} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white">
            <Download className="h-4 w-4" /> Save report
          </motion.button>
          <motion.button type="button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }} onClick={copy} className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ring-1 ${cert.isFake ? "bg-rose-50 text-rose-700 ring-rose-200" : "bg-emerald-50 text-emerald-700 ring-emerald-200"}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={copied ? "c" : "n"} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </motion.span>
            </AnimatePresence>
            {copied ? "Copied" : "Copy ID"}
          </motion.button>
        </div>
        <p className="relative mt-5 text-[11px] text-slate-400">
          Analyzed locally via PyTorch ResNet18 inference.
        </p>
      </motion.div>
    </motion.div>
  );
}

function VerifySection() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ url: string; name: string; size: string; raw?: File } | null>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [step, setStep] = useState(0);
  const [cert, setCert] = useState<Certificate | null>(null);

  const src = file?.url ?? IMG.c;
  const displayName = file?.name ?? "sample-portrait.jpg";
  const displaySize = file?.size ?? "Sample image";

  useEffect(() => {
    return () => {
      if (file) URL.revokeObjectURL(file.url);
    };
  }, [file]);

  const accept = (f: File | undefined | null) => {
    if (!f) return;

    if (!f.type.startsWith("image/")) {
      setError("Please choose a valid image (JPG, PNG, or WebP).");
      return;
    }

    setError("");
    setFile({ url: URL.createObjectURL(f), name: f.name, size: formatBytes(f.size), raw: f });
    setPhase("idle");
    setStep(0);
    setCert(null);
  };

  const start = async () => {
    if (!file?.raw) {
      setError("Please upload an image first.");
      return;
    }
    setStep(0);
    setCert(null);
    setPhase("running");
    setError("");

    const timer = setInterval(() => {
      setStep((s) => (s < 4 ? s + 1 : s));
    }, 1200);

    try {
      const formData = new FormData();
      formData.append("file", file.raw);

      const response = await fetch("http://localhost:8000/verify", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      clearInterval(timer);

      if (response.ok && data.status === "success") {
        setStep(5);
        setCert({
          id: `TL-${Date.now().toString(36).toUpperCase()}`,
          issued: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
          name: file.name,
          size: file.size,
          confidence: `${data.confidence}%`,
          isFake: data.is_fake,
        });
        setPhase("done");
      } else {
        throw new Error("Backend verification failed.");
      }
    } catch (err) {
      clearInterval(timer);
      console.error(err);
      setError("Failed to connect to the Python backend. Is FastAPI running on port 8000?");
      setPhase("idle");
    }
  };

  const reset = () => {
    setPhase("idle");
    setStep(0);
    setCert(null);
  };

  const pct = phase === "done" ? 100 : Math.round((step / STEPS.length) * 100);

  return (
    <section id="verify" className="relative px-6 py-32 md:py-44">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Verification Studio"
          title={
            <>
              Check anything. <span className="text-emerald-500">Prove everything.</span>
            </>
          }
          sub="Drop in a photo and watch Truelens examine it for signs of AI manipulation."
        />

        <motion.div
          initial={{ opacity: 0, y: 70 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 1, ease: EASE }}
          className="relative mt-20 overflow-hidden rounded-[2.5rem] border border-white bg-white/70 p-4 shadow-[0_60px_120px_-50px_rgba(15,23,42,0.4)] backdrop-blur-2xl md:p-8"
        >
          <div className="mb-6 flex items-center gap-2 px-2">
            <span className="h-3 w-3 rounded-full bg-rose-300" />
            <span className="h-3 w-3 rounded-full bg-amber-300" />
            <span className="h-3 w-3 rounded-full bg-emerald-300" />
            <span className="ml-3 text-xs font-medium text-slate-400">truelens / studio</span>
          </div>

          <AnimatePresence mode="wait">
            {phase !== "done" ? (
              <motion.div
                key="work"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid gap-8 lg:grid-cols-2"
              >
                <div className="flex flex-col gap-6">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setOver(true);
                    }}
                    onDragLeave={() => setOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setOver(false);
                      accept(e.dataTransfer.files?.[0]);
                    }}
                  >
                    <motion.div
                      animate={{ scale: over ? 0.95 : 1 }}
                      whileHover={{ scale: 0.97 }}
                      transition={{ type: "spring", stiffness: 300, damping: 16 }}
                      onClick={() => inputRef.current?.click()}
                      className={`relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                        over ? "border-emerald-400 bg-emerald-50" : "border-slate-300 bg-slate-50/80 hover:border-emerald-300"
                      }`}
                    >
                      <motion.div
                        animate={over ? { y: -10, scale: 1.2 } : { y: [0, -6, 0] }}
                        transition={over ? { type: "spring" } : { duration: 2.4, repeat: Infinity }}
                        className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-emerald-500 shadow-lg shadow-emerald-500/10"
                      >
                        <UploadCloud className="h-8 w-8" />
                      </motion.div>
                      <p className="mt-5 text-lg font-semibold text-slate-800">
                        {over ? "Release to upload" : "Drag & drop your image"}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">or click to browse · JPG, PNG, WebP</p>
                      <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          accept(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </motion.div>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600"
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <motion.div layout className="flex items-center gap-4 rounded-2xl bg-slate-50/80 p-3 pr-5">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                      <img src={src} alt="Selected" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 truncate font-medium text-slate-800">
                        <FileImage className="h-4 w-4 shrink-0 text-emerald-500" />
                        <span className="truncate">{displayName}</span>
                      </p>
                      <p className="text-sm text-slate-400">{displaySize}</p>
                    </div>
                  </motion.div>

                  <div className="rounded-3xl bg-slate-50/80 p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-700">Verification progress</p>
                      <span className="text-sm font-semibold tabular-nums text-emerald-600">{pct}%</span>
                    </div>
                    <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-200">
                      <motion.div
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: EASE }}
                        className="h-full rounded-full bg-gradient-to-r from-emerald-300 to-emerald-500"
                      />
                    </div>
                    <ul className="space-y-1">
                      {STEPS.map((s, n) => {
                        const Icon = s.icon;
                        const doneStep = phase === "running" && n < step;
                        const current = phase === "running" && n === step;
                        return (
                          <motion.li
                            key={s.title}
                            animate={{
                              opacity: phase === "idle" ? 0.55 : doneStep || current ? 1 : 0.4,
                              x: current ? 6 : 0,
                            }}
                            className={`flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors ${
                              current ? "bg-white shadow-md" : ""
                            }`}
                          >
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                doneStep ? "bg-emerald-500 text-white" : current ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
                              }`}
                            >
                              {doneStep ? (
                                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400 }}>
                                  <Check className="h-5 w-5" />
                                </motion.span>
                              ) : current ? (
                                <motion.span animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}>
                                  <Sparkles className="h-5 w-5" />
                                </motion.span>
                              ) : (
                                <Icon className="h-5 w-5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-800">
                                {s.title}
                                {current && (
                                  <motion.span
                                    animate={{ opacity: [0, 1, 0] }}
                                    transition={{ duration: 1.2, repeat: Infinity }}
                                  >
                                    ...
                                  </motion.span>
                                )}
                              </p>
                              <p className="truncate text-xs text-slate-400">{s.desc}</p>
                            </div>
                          </motion.li>
                        );
                      })}
                    </ul>
                  </div>

                  <MagneticButton onClick={start} disabled={phase === "running"} className="w-full py-5 text-base">
                    {phase === "running" ? (
                      <>
                        <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                          <Sparkles className="h-5 w-5" />
                        </motion.span>
                        Authenticating...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-5 w-5" /> Authenticate
                      </>
                    )}
                  </MagneticButton>
                </div>

                <div className="relative">
                  <HeatmapSlider src={src} />
                  <AnimatePresence>
                    {phase === "running" && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/5] overflow-hidden rounded-3xl"
                      >
                        <motion.div
                          className="absolute inset-x-0 h-28 bg-gradient-to-b from-transparent via-emerald-300/50 to-transparent"
                          animate={{ top: ["-25%", "100%"] }}
                          transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
                        />
                        <motion.div
                          className="absolute inset-x-0 h-[2px] bg-emerald-400 shadow-[0_0_24px_6px_rgba(52,211,153,0.8)]"
                          animate={{ top: ["0%", "100%"] }}
                          transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              cert && (
                <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-2 md:p-6">
                  <SuccessState cert={cert} onReset={reset} />
                </motion.div>
              )
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. HOW IT WORKS, FAQ, CTA                                                 */
/* -------------------------------------------------------------------------- */

const HOW = [
  {
    icon: UploadCloud,
    title: "Share the image",
    text: "Drop in an image. Nothing is published, and you stay in control of your media.",
  },
  {
    icon: ScanFace,
    title: "We look closer than the eye can",
    text: "Truelens studies thousands of tiny clues in light, texture and detail that human eyes simply miss.",
  },
  {
    icon: BadgeCheck,
    title: "Receive your verdict",
    text: "Get a clear Real or Fake result with a confidence score you can download.",
  },
];

function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 70%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 20 });

  return (
    <section id="how" ref={ref} className="relative bg-white/60 px-6 py-32 md:py-44">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              Three calm steps to <span className="text-emerald-500">certainty.</span>
            </>
          }
        />

        <div className="relative mt-24">
          <div className="absolute bottom-0 left-6 top-0 w-[2px] bg-slate-200 md:left-1/2 md:-translate-x-1/2">
            <motion.div style={{ scaleY }} className="h-full w-full origin-top bg-gradient-to-b from-emerald-300 to-emerald-500" />
          </div>

          <div className="space-y-20">
            {HOW.map((h, i) => {
              const Icon = h.icon;
              const left = i % 2 === 0;
              return (
                <div key={h.title} className="relative grid items-center md:grid-cols-2">
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={viewport}
                    transition={{ type: "spring", stiffness: 260, damping: 14 }}
                    className="absolute left-6 top-1/2 z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white shadow-lg shadow-emerald-500/40 ring-8 ring-slate-50 md:left-1/2"
                  >
                    {i + 1}
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: left ? -60 : 60 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={viewport}
                    transition={{ duration: 0.9, ease: EASE }}
                    whileHover={{ y: -6 }}
                    className={`ml-16 rounded-3xl border border-white bg-white/80 p-8 shadow-[0_30px_60px_-30px_rgba(15,23,42,0.25)] backdrop-blur-xl md:ml-0 ${
                      left ? "md:col-start-1 md:mr-16" : "md:col-start-2 md:ml-16"
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">{h.title}</h3>
                    <p className="mt-2 leading-relaxed text-slate-500">{h.text}</p>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: "Is my media stored or shared?",
    a: "No. Your images are examined privately and never published. You decide who sees the result.",
  },
  {
    q: "How accurate is Truelens?",
    a: "Truelens looks at thousands of subtle signals, but no detector is perfect. We show a confidence level so you always know how sure we are.",
  },
  {
    q: "Which image formats are supported?",
    a: "This studio accepts standard image formats including JPG, PNG, and WebP.",
  },
  {
    q: "Is this page performing a real analysis?",
    a: "Yes! This page is fully connected to your local Python FastAPI and PyTorch backend running ResNet18.",
  },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="relative px-6 py-32 md:py-44">
      <div className="mx-auto max-w-3xl">
        <SectionHeading
          eyebrow="Questions"
          title={
            <>
              Good questions, <span className="text-emerald-500">honest answers.</span>
            </>
          }
        />
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mt-16 space-y-4"
        >
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={f.q}
                variants={fadeUp}
                layout
                className="overflow-hidden rounded-3xl border border-white bg-white/80 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.25)] backdrop-blur-xl"
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-7 py-6 text-left"
                >
                  <span className="flex items-center gap-3 text-lg font-medium text-slate-800">
                    <HelpCircle className="h-5 w-5 text-emerald-500" />
                    {f.q}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"
                  >
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                    >
                      <p className="px-7 pb-7 pl-[3.75rem] leading-relaxed text-slate-500">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="px-6 pb-32">
      <motion.div
        initial={{ opacity: 0, y: 60, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={viewport}
        transition={{ duration: 1, ease: EASE }}
        className="relative mx-auto max-w-6xl overflow-hidden rounded-[3rem] bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 px-8 py-24 text-center text-white shadow-[0_60px_120px_-40px_rgba(5,150,105,0.6)]"
      >
        <motion.div
          className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-white/10 blur-2xl"
          animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-24 -right-16 h-96 w-96 rounded-full bg-teal-300/20 blur-3xl"
          animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative">
          <h2 className="mx-auto max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight md:text-6xl">
            Truth deserves a witness.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-emerald-50/90">
            Join the people and organisations who refuse to let fakes decide what is real.
          </p>
          <div className="mt-10 flex justify-center">
            <MagneticButton variant="light" onClick={() => scrollToId("verify")}>
              Start verifying <ArrowRight className="h-4 w-4" />
            </MagneticButton>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Footer                                                                    */
/* -------------------------------------------------------------------------- */

function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const bigY = useTransform(scrollYProgress, [0, 1], [120, 0]);
  const bigOpacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const cols = [
    { title: "Product", links: ["Verification Studio", "For newsrooms", "For banks"] },
    { title: "Learn", links: ["Spot a deepfake", "Safety guides", "Research", "Glossary"] },
    { title: "Company", links: ["About", "Careers", "Press", "Contact"] },
    { title: "Legal", links: ["Privacy", "Terms", "Security", "Accessibility"] },
  ];

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-slate-200 bg-white px-6 pt-24">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-[800px] -translate-x-1/2 rounded-full bg-emerald-100/60 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-16 lg:grid-cols-[1.3fr_2fr]">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/30">
                <ScanFace className="h-5 w-5" />
              </span>
              <span className="text-xl font-semibold tracking-tight text-slate-900">Truelens</span>
            </div>
            <p className="mt-5 max-w-sm leading-relaxed text-slate-500">
              Guarding digital truth, one image at a time. Get calm, clear updates on the fight against synthetic media.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.includes("@")) setJoined(true);
              }}
              className="mt-8 flex max-w-sm items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1.5 pl-5 focus-within:border-emerald-300 focus-within:ring-4 focus-within:ring-emerald-100"
            >
              <Mail className="h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-w-0 flex-1 bg-transparent px-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.93 }}
                className="rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={joined ? "j" : "s"}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    {joined ? (
                      <>
                        <Check className="h-4 w-4" /> Joined
                      </>
                    ) : (
                      "Subscribe"
                    )}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            </form>

            <div className="mt-8 flex gap-3">
              {[Globe, MessageCircle, Share2, Mail].map((Icon, i) => (
                <motion.a
                  key={i}
                  href="#top"
                  onClick={(e) => e.preventDefault()}
                  aria-label="Social link"
                  whileHover={{ y: -5, scale: 1.1, backgroundColor: "#10b981", color: "#ffffff" }}
                  whileTap={{ scale: 0.9 }}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500"
                >
                  <Icon className="h-5 w-5" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            className="grid grid-cols-2 gap-10 sm:grid-cols-4"
          >
            {cols.map((c) => (
              <motion.div key={c.title} variants={fadeUp}>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-900">{c.title}</p>
                <ul className="mt-5 space-y-3">
                  {c.links.map((l) => (
                    <li key={l}>
                      <motion.a
                        href="#top"
                        onClick={(e) => e.preventDefault()}
                        whileHover={{ x: 6, color: "#059669" }}
                        className="inline-block text-slate-500"
                      >
                        {l}
                      </motion.a>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <motion.div
          style={{ y: bigY, opacity: bigOpacity, WebkitTextStroke: "1.5px rgba(16,185,129,0.35)" }}
          className="pointer-events-none mt-20 select-none text-center text-[22vw] font-bold leading-[0.8] tracking-tighter text-transparent"
        >
          Truelens
        </motion.div>

        <div className="relative z-10 -mt-4 flex flex-col items-center justify-between gap-4 border-t border-slate-200 py-8 text-sm text-slate-400 md:flex-row">
          <p>© 2026 Truelens. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Crafted with care for a more honest internet <ShieldCheck className="h-4 w-4 text-emerald-500" />
          </p>
          <motion.button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.92 }}
            className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-5 py-2.5 font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
          >
            Back to top <ArrowUp className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function Page() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 antialiased selection:bg-emerald-200/60">
      <ScrollProgress />
      <CursorGlow />
      <Navbar />
      <Hero />
      <Awareness />
      <RealVsFake />
      <VerifySection />
      <HowItWorks />
      <Faq />
      <FinalCta />
      <Footer />
    </main>
  );
}
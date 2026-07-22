"use client";

import Link from "next/link";
import { DotsShader } from "../dots-shader";

interface HeroProps {
  title?: string;
  description?: string;
  logoColor?: string;
  countryCode?: string;
}

const Hero = ({ title, description, logoColor, countryCode = "us" }: HeroProps) => {
  const hueRotation = logoColor || "0";

  return (
    <div className="h-[75vh] w-full border-b border-border relative bg-slate-950 overflow-hidden">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle at center, rgb(59, 130, 246) 0%, transparent 70%)`,
          filter: `hue-rotate(${hueRotation}deg)`,
        }}
      />

      <div
        style={{ filter: `hue-rotate(${hueRotation}deg)` }}
        className="absolute inset-0"
      >
        <DotsShader
          className="absolute inset-0"
          squareSize={3}
          gridGap={3}
          color="rgb(59, 130, 246)"
          maxOpacity={0.5}
          flickerChance={0.3}
        />
      </div>

      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center sm:p-32 gap-6">
        <span>
          <h1 className="text-4xl leading-10 text-white font-bold tracking-tight">
            {title || "E-commerce Starter Template"}
          </h1>
          <h2
            className="mt-2 uppercase tracking-wider text-xl leading-10 text-blue-200 font-bold"
            style={{ filter: `hue-rotate(${hueRotation}deg)` }}
          >
            {description || "Powered by Openfront and Next.js"}
          </h2>
        </span>
        <div className="flex gap-4 mt-4">
          <Link
            href={`/${countryCode}/live`}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
          >
            Watch Live Shopping
          </Link>
          <Link
            href={`/${countryCode}/store`}
            className="px-6 py-3 border border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-slate-950 font-semibold rounded-lg transition-colors"
          >
            Browse Store
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Hero;

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function AssistantOrb() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="relative flex items-center justify-center w-16 h-16 perspective-1000 group cursor-pointer z-50 shrink-0">
      {/* Sombra dinâmica sincronizada com o eixo Y */}
      <div className="absolute -bottom-4 w-12 h-2.5 bg-black/15 rounded-[100%] blur-sm animate-shadow-pulse" />

      {/* Aura/orbs pulsando */}
      <div className="absolute inset-0 rounded-full border-[1.5px] border-red-500/40 animate-pulse-ring-1" />
      <div className="absolute inset-[-6px] rounded-full border-[1.5px] border-red-500/20 animate-pulse-ring-2" />
      <div className="absolute inset-[-12px] rounded-full border-[1.5px] border-red-500/10 animate-pulse-ring-3" />

      {/* Partículas orbitais reforçando o campo de energia */}
      <div className="absolute inset-[-18px] animate-spin-slow rounded-full pointer-events-none">
        <div className="absolute top-0 left-1/2 w-1.5 h-1.5 bg-red-400 rounded-full shadow-[0_0_8px_rgba(248,113,113,0.8)]" />
        <div className="absolute bottom-1/4 right-0 w-2 h-2 bg-red-300 rounded-full shadow-[0_0_6px_rgba(252,165,165,0.8)]" />
        <div className="absolute bottom-1/4 left-0 w-1 h-1 bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
      </div>

      {/* SVG Filters para criar o efeito orgânico de ondas (cabelos ondulando) */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <filter id="wave-hair" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" result="noise" seed="5" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G">
              <animate attributeName="scale" values="1;5;1" dur="3s" repeatCount="indefinite" />
            </feDisplacementMap>
          </filter>
        </defs>
      </svg>

      {/* Personagem Flutuante com rotação suave (X e Y) simulando profundidade 3D */}
      <div className="relative w-12 h-12 animate-float-3d transform-style-3d transition-transform duration-300 group-hover:scale-110">
        
        {/* Camada Base (Rosto) - Sem distorção */}
        <div className="absolute inset-0 mask-face">
          <Image 
            src="/Isaac2.png" 
            alt="Assistant 3D"
            fill
            className="object-contain"
          />
        </div>

        {/* Camada do Cabelo - Distorção ondulada com timings defasados aplicada pela máscara */}
        <div 
          className="absolute inset-0 mask-hair"
          style={{ filter: 'url(#wave-hair)' }}
        >
          <Image 
            src="/Isaac2.png" 
            alt="Assistant Hair"
            fill
            className="object-contain"
          />
        </div>
      </div>

      <style jsx global>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-3d {
          transform-style: preserve-3d;
        }

        /* Separa a imagem para animar apenas o topo (cabelos) */
        .mask-hair {
          -webkit-mask-image: linear-gradient(to bottom, black 40%, transparent 50%);
          mask-image: linear-gradient(to bottom, black 40%, transparent 50%);
        }
        .mask-face {
          -webkit-mask-image: linear-gradient(to bottom, transparent 35%, black 45%);
          mask-image: linear-gradient(to bottom, transparent 35%, black 45%);
        }

        @keyframes float-3d {
          0%, 100% {
            transform: translateY(0) rotateX(8deg) rotateY(-12deg);
          }
          50% {
            transform: translateY(-8px) rotateX(-8deg) rotateY(12deg);
          }
        }
        .animate-float-3d {
          animation: float-3d 4s ease-in-out infinite;
        }

        @keyframes shadow-pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.4;
          }
          50% {
            transform: scale(0.6);
            opacity: 0.15;
          }
        }
        .animate-shadow-pulse {
          animation: shadow-pulse 4s ease-in-out infinite;
        }

        @keyframes pulse-ring {
          0% {
            transform: scale(0.7);
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: scale(1.3);
            opacity: 0;
          }
        }
        .animate-pulse-ring-1 {
          animation: pulse-ring 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        .animate-pulse-ring-2 {
          animation: pulse-ring 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          animation-delay: 0.8s;
        }
        .animate-pulse-ring-3 {
          animation: pulse-ring 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          animation-delay: 1.6s;
        }

        .animate-spin-slow {
          animation: spin 7s linear infinite;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}

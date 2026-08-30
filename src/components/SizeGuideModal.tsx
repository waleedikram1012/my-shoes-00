"use client";

import React from "react";
import { X, Ruler } from "lucide-react";

export default function SizeGuideModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  const sizingData = [
    { us: "7", uk: "6", eu: "40", cm: "25.0" },
    { us: "8", uk: "7", eu: "41", cm: "26.0" },
    { us: "9", uk: "8", eu: "42.5", cm: "27.0" },
    { us: "10", uk: "9", eu: "44", cm: "28.0" },
    { us: "11", uk: "10", eu: "45", cm: "29.0" },
    { us: "12", uk: "11", eu: "46", cm: "30.0" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-brand-card border border-brand-border rounded-2xl max-w-lg w-full p-6 relative space-y-6 acid-glow animate-scale-up">
        <button
          onClick={onClose}
          aria-label="Close size guide"
          className="absolute top-4 right-4 text-brand-muted hover:text-brand-text p-1.5 rounded-lg hover:bg-brand-dark transition-colors"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 border-b border-brand-border pb-4">
          <div className="bg-brand-500/20 p-2.5 rounded-xl text-brand-500">
            <Ruler size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-brand-text uppercase tracking-wide">
              SHOES SIZE GUIDE
            </h3>
            <p className="text-xs text-brand-muted">International Conversion & Foot Measurement</p>
          </div>
        </div>

        {/* Size Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-brand-text border-collapse">
            <thead>
              <tr className="border-b border-brand-border text-brand-500 font-bold uppercase">
                <th className="py-2.5 px-3">US</th>
                <th className="py-2.5 px-3">UK</th>
                <th className="py-2.5 px-3">EU</th>
                <th className="py-2.5 px-3">CM (Insole)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/40">
              {sizingData.map((row) => (
                <tr key={row.us} className="hover:bg-brand-dark/40">
                  <td className="py-2 px-3 font-bold text-brand-text">{row.us}</td>
                  <td className="py-2 px-3 text-brand-muted font-medium">{row.uk}</td>
                  <td className="py-2 px-3 text-brand-muted font-medium">{row.eu}</td>
                  <td className="py-2 px-3 text-brand-500 font-bold">{row.cm} cm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Measuring Tip */}
        <div className="bg-brand-dark p-4 rounded-xl border border-brand-border text-xs text-brand-muted space-y-1.5">
          <p className="font-bold text-brand-text uppercase text-[11px]">How to Measure Your Foot:</p>
          <ol className="list-decimal list-inside space-y-1 text-brand-text">
            <li>Place a piece of paper on the floor against a straight wall.</li>
            <li>Stand on the paper with your heel firmly touching the wall.</li>
            <li>Mark the tip of your longest toe on the paper.</li>
            <li>Measure distance in CM and compare with the chart above.</li>
          </ol>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-brand-500 text-black font-bold uppercase py-3 rounded-xl hover:bg-brand-600 transition-colors text-xs tracking-wider shadow-sm"
        >
          GOT IT
        </button>
      </div>
    </div>
  );
}

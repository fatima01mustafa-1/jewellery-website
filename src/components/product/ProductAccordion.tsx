"use client";

import { useState, type ReactNode } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

interface AccordionItem {
  title: string;
  content: ReactNode;
}

interface ProductAccordionProps {
  items: AccordionItem[];
}

export function ProductAccordion({ items }: ProductAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="border-t border-outline-variant/50">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `accordion-panel-${index}`;
        const buttonId = `accordion-button-${index}`;

        return (
          <div key={item.title} className="border-b border-outline-variant/50">
            <button
              id={buttonId}
              type="button"
              className="w-full py-5 flex justify-between items-center font-label-md text-[11px] text-on-surface tracking-[0.14em] hover:text-primary transition-colors duration-200"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              aria-controls={panelId}
            >
              <span>{item.title}</span>
              <MaterialIcon
                name="expand_more"
                className={`text-on-surface-variant transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="grid transition-[grid-template-rows] duration-300 ease-out"
              style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden">
                <div className="text-on-surface-variant text-sm leading-relaxed pb-6 pr-4">
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

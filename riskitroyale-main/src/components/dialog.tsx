"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export function Dialog({ title, children, close, className = "" }: {
  title: string; children: React.ReactNode; close: () => void; className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    element?.querySelector<HTMLElement>("[data-initial-focus]")?.focus();
    return () => element?.close();
  }, []);
  return <dialog ref={dialog} className={`dialog ${className}`} aria-label={title} onCancel={event => {
    event.preventDefault();
    close();
  }} onClick={event => {
    if (event.target === event.currentTarget) close();
  }}>
    <div className="dialog-inner"><div className="dialog-head"><h2>{title}</h2><button type="button" aria-label="Close dialog" className="icon-button" onClick={close}><X size={18} /></button></div>
      {children}</div>
  </dialog>;
}

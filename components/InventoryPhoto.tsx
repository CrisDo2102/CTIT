"use client";

import { useId, useRef, useState } from "react";
import { SafeImage } from "@/components/SafeImage";
import { InventoryIcon } from "@/components/icons";

/** Native modal supplies keyboard focus containment and Escape dismissal. */
export function InventoryPhoto({ src, title }: { src: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = useId();
  const [opened, setOpened] = useState(false);
  const fallback = <div className="inventory-image-fallback"><InventoryIcon /><span>Chưa có ảnh vật tư</span></div>;
  return (
    <div className="inventory-photo">
      <div className="inventory-photo-frame"><SafeImage src={src} alt={title} loading="eager" fallback={fallback} /></div>
      {src ? <button ref={trigger} type="button" className="inventory-photo-open" onClick={() => { setOpened(true); dialog.current?.showModal(); }}>Xem ảnh lớn<span aria-hidden="true"> ⤢</span></button> : null}
      <dialog ref={dialog} className="inventory-photo-dialog" aria-labelledby={label} onClose={() => { setOpened(false); trigger.current?.focus(); }} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="inventory-photo-panel">
          <div className="inventory-photo-head"><h2 id={label}>{title}</h2><button type="button" onClick={() => dialog.current?.close()} aria-label="Đóng ảnh lớn">Đóng ×</button></div>
          {opened ? <SafeImage src={src} alt={title} fallback={fallback} /> : null}
        </div>
      </dialog>
    </div>
  );
}

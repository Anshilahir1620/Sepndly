import { useRef, useEffect, useState, type ReactNode } from "react";
export default function Modal({
  title,
  close,
  submit,
  children,
  label,
}: {
  title: string;
  close: () => void;
  submit: (f: FormData) => Promise<void>;
  children: ReactNode;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    [error, set] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="row between">
        <h2>{title}</h2>
        <button className="flat" disabled={busy} onClick={close}>
          ✕
        </button>
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          wait(true);
          try {
            await submit(new FormData(e.currentTarget));
            close();
          } catch (err) {
            set(String(err));
            wait(false);
          }
        }}
      >
        {children}
        <span className="red" role="alert">
          {error}
        </span>
        <button disabled={busy} className="primary">
          {busy ? "Saving…" : label}
        </button>
      </form>
    </dialog>
  );
}

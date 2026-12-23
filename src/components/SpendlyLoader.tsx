import { Layers } from "lucide-react";
import styles from "./SpendlyLoader.module.css";

export default function SpendlyLoader({ dashboard = false }) {
  return (
    <div className={styles.screen} role="status" aria-live="polite">
      <div className={styles.mark} aria-hidden="true">
        <Layers strokeWidth={1.7} />
      </div>
      <strong>Spendly</strong>
      <span>
        {dashboard ? "Opening your dashboard…" : "Loading your account…"}
      </span>
    </div>
  );
}

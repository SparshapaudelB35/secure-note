import styles from "./Common.module.css";

export function Input(props) {
  return <input className={styles.control} {...props} />;
}

export function Textarea(props) {
  return <textarea className={styles.control} {...props} />;
}

export function Select({ children, ...props }) {
  return (
    <select className={styles.control} {...props}>
      {children}
    </select>
  );
}

export function Checkbox({ label, ...props }) {
  return (
    <label>
      <input type="checkbox" {...props} /> <span>{label}</span>
    </label>
  );
}

export function Card({ children, className = "" }) {
  return <section className={`${styles.card} ${className}`}>{children}</section>;
}

export function ErrorState({ title = "Something went wrong", message = "Please try again." }) {
  return (
    <div className={styles.error} role="alert">
      <span>!</span>
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}

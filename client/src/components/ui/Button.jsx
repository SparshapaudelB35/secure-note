import { Icon } from "./index";

export default function Button({ children, variant = "primary", icon, ...props }) {
  return (
    <button className={`button button--${variant}`} {...props}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

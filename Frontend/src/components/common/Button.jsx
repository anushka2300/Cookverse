export default function Button({ children, className = '', variant = 'primary', ...props }) {
  const variantClass = variant === 'secondary' ? 'button-secondary' : 'button-primary';
  return (
    <button className={`${variantClass} ${className}`} {...props}>
      {children}
    </button>
  );
}

export default function Button({ variant = 'primary', size, className = '', children, ...rest }) {
  return (
    <button className={`btn btn--${variant} ${size ? `btn--${size}` : ''} ${className}`} {...rest}>
      {children}
    </button>
  );
}

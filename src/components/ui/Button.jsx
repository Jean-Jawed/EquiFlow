const Button = ({ 
  children, 
  onClick, 
  type = 'button', 
  variant = 'primary', 
  disabled = false,
  className = ''
}) => {
  const baseClass = variant === 'primary' ? 'btn-primary' :
                    variant === 'secondary' ? 'btn-secondary' :
                    variant === 'success' ? 'btn-success' :
                    variant === 'danger' ? 'btn-danger' : 'btn-primary';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClass} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  );
};

export default Button;

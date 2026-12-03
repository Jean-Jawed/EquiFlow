const Card = ({ children, className = '', onClick }) => {
  return (
    <div
      className={`sheet p-5 ${className}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {children}
    </div>
  );
};

export default Card;

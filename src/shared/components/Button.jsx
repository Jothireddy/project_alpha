export default function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
  className = '',
  as: Component = 'button',
  ...rest
}) {
  const baseStyles =
    'px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-gradient-to-r from-[#003D6B] to-[#1E5F8C] hover:from-[#1E5F8C] hover:to-[#4FC3DC] text-white shadow-md hover:shadow-lg',
    secondary: 'bg-[#E8F4F8] hover:bg-[#4FC3DC]/20 text-[#003D6B] border border-[#4FC3DC]/30',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-md hover:shadow-lg',
    success: 'bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg'
  };

  const variantClasses = variants[variant] || variants.primary;

  if (Component === 'button') {
    return (
      <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`${baseStyles} ${variantClasses} ${className}`}
        {...rest}
      >
        {children}
      </button>
    );
  }

  return (
    <Component
      onClick={onClick}
      className={`${baseStyles} ${variantClasses} ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}
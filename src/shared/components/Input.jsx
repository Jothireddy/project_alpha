export default function Input({ 
  label, 
  type = 'text', 
  value, 
  onChange, 
  placeholder,
  error,
  required = false 
}) {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-[#003D6B] mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4FC3DC] transition-all duration-200 ${
          error ? 'border-red-500' : 'border-[#4FC3DC]/30 hover:border-[#4FC3DC]/50'
        }`}
      />
      {error && (
        <p className="mt-1 text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}
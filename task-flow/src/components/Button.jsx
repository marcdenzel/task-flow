function Button({ children, className = "", type = "button", onClick , name}) {
  return (
    <button
      type={type}
      
      onClick={onClick}
      name={name}
      className={`inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#aa3bff] border border-transparent rounded-md shadow-sm hover:bg-[#9b33e6] focus:outline-none focus:ring-2 focus:ring-[#aa3bff] focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none transition ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;
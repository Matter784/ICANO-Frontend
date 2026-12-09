export default function FieldError({ children }) {
  if (!children) return null;
  return (
    <p className="mt-1 text-xs text-red-600">{children}</p>
  );
}

export default function AuthLayout({ children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-10">
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}

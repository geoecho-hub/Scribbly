export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <div className={`${className} rounded-full bg-black dark:bg-white`} />
  );
}

import logoImage from "@assets/Logo_1762516625370.png";

export function Logo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <img src={logoImage} alt="Scribbly Logo" className={className} />
  );
}

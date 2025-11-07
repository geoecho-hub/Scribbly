import logoImage from "@assets/Group 5_1762516808756.png";

export function Logo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <img src={logoImage} alt="Scribbly Logo" className={className} />
  );
}

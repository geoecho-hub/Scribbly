export function Logo({ className = "h-10 w-auto" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 200 50" 
      className={className}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <text
        x="10"
        y="35"
        className="fill-black dark:fill-white font-bold"
        style={{ fontSize: '32px', fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        Scribbly
      </text>
      <path
        d="M 5 40 Q 15 35, 25 40"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="text-blue-600 dark:text-blue-400"
      />
    </svg>
  );
}

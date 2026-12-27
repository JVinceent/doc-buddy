import type { Who } from "@/lib/types";

/** Simple drawn people for the pretend call. These are not photos of anyone. */
function DoctorDrawing() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 150" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 size-full">
      <circle cx="100" cy="24" r="13" fill="#3A2A2A" />
      <path d="M66 74c-4-34 12-50 34-50s38 16 34 50z" fill="#3A2A2A" />
      <path d="M40 150c2-32 24-44 60-44s58 12 60 44z" fill="#fff" />
      <path d="M84 106h32l-16 34z" fill="#1D9D56" />
      <path d="M90 90h20v18a10 10 0 0 1-20 0z" fill="#E0A67E" />
      <ellipse cx="100" cy="70" rx="25" ry="29" fill="#F0BC95" />
      <path d="M73 66c4-20 16-26 28-26s22 8 26 26c-14-4-22-10-26-16-6 8-16 14-28 16z" fill="#3A2A2A" />
      <circle cx="90" cy="72" r="3" fill="#242933" />
      <circle cx="111" cy="72" r="3" fill="#242933" />
      <path d="M91 84q9 8 18 0" fill="none" stroke="#B4483A" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function MiaDrawing() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 150" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 size-full">
      <path d="M58 132c-8-66 6-104 42-104s50 38 42 104z" fill="#1F2430" />
      <path d="M44 150c2-30 24-40 56-40s54 10 56 40z" fill="#F2C14E" />
      <path d="M90 92h20v18a10 10 0 0 1-20 0z" fill="#CF9468" />
      <ellipse cx="100" cy="72" rx="25" ry="29" fill="#E3AC80" />
      <path d="M74 70c-2-22 10-32 26-32s28 10 26 32c-6-12-12-18-20-20-8 6-20 10-32 20z" fill="#1F2430" />
      <circle cx="90" cy="75" r="3" fill="#242933" />
      <circle cx="111" cy="75" r="3" fill="#242933" />
      <path d="M94 88q6 4 12 0" fill="none" stroke="#A4513F" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Give it a position, `relative` or `absolute`, in `className`. */
export function Tile({ who, name, speaking, className = "" }: { who: Who; name: string; speaking: boolean; className?: string }) {
  return (
    <div className={`overflow-hidden ${who === "doctor" ? "bg-[#CCE9FF]" : "bg-[#D9E7D8]"} ${className}`}>
      {who === "doctor" ? <DoctorDrawing /> : <MiaDrawing />}
      <p className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1 text-[14px] leading-tight font-semibold text-white">
        {name}
        {speaking && (
          <span aria-hidden="true" className="flex h-3 items-end gap-0.5">
            <i className="h-2 w-[3px] animate-pulse rounded bg-white" />
            <i className="h-3 w-[3px] animate-pulse rounded bg-white [animation-delay:200ms]" />
            <i className="h-1.5 w-[3px] animate-pulse rounded bg-white [animation-delay:400ms]" />
          </span>
        )}
      </p>
    </div>
  );
}

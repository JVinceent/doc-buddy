import { type Feeling, Mascot } from "./mascot/Mascot";

/** Doc Buddy's face in a circle. */
export function Face({ feeling, className }: { feeling?: Feeling; className: string }) {
  return (
    <span aria-hidden="true" className={`block flex-none overflow-hidden rounded-full bg-[#CCE9FF] ${className}`}>
      <Mascot still feeling={feeling} viewBox="558 188 956 956" className="size-full" />
    </span>
  );
}

import { useName } from "../NameProvider";

/**
 * Beside Mika's exact words when they match a danger rule.
 * `expected` is for "when would you get help?", where a good answer can hold the same words.
 */
export function DangerNote({ expected = false }: { expected?: boolean }) {
  const name = useName();
  return expected ? (
    <p className="mt-2 rounded-[16px] bg-pale px-4 py-2 text-[16px] font-semibold text-press-dark">
      She mentions hurting herself. That can be a good answer here, but please ask her how she is now.
    </p>
  ) : (
    <p className="mt-2 rounded-[16px] bg-danger px-4 py-2 text-[16px] font-semibold text-white">
      These words may mean {name} needs help now. Please ask her about them.
    </p>
  );
}

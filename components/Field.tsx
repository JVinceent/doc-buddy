import type { ComponentProps } from "react";

/** One labelled box on the log in and sign-up pages. `hint` is one quiet line below it. */
export function Field({ id, label, hint, ...input }: { id: string; label: string; hint?: string } & ComponentProps<"input">) {
  return (
    <div>
      <label htmlFor={id} className="text-[16px] text-quiet">
        {label}
      </label>
      <input
        id={id}
        name={id}
        aria-describedby={hint && `${id}-hint`}
        className="mt-1.5 h-14 w-full rounded-[20px] bg-page px-5 text-[17px] font-semibold aria-invalid:outline-2 aria-invalid:outline-danger"
        {...input}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 ml-1 text-[15px] text-quiet">
          {hint}
        </p>
      )}
    </div>
  );
}

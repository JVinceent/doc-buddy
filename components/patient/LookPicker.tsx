import { LookButtons } from "../LookButtons";

export function LookPicker() {
  return (
    <section className="rounded-[28px] bg-white px-6 py-5">
      <h2 id="look" className="text-[17px]">
        Light or dark mode
      </h2>
      <LookButtons labelledBy="look" className="mt-3 bg-page" />
      <p className="mt-2.5 text-[15px] text-quiet">Auto turns dark from 6 PM to 6 AM.</p>
    </section>
  );
}

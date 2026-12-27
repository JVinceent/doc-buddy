import { WriteBox } from "./WriteBox";

/** "Ask Doc for me": Doc Buddy passes on Mia's exact words. No AI reads or rewrites them. */
export function AskDoc({ sample, send, close }: { sample: string; send: (text: string) => Promise<boolean>; close: () => void }) {
  return (
    <WriteBox
      id="question"
      label="Ano ang gusto mong itanong?"
      checkTitle="Ito ang itatanong ko kay Doc:"
      sendLabel="Itanong mo kay Doc"
      sample={{ text: sample, label: sample }}
      send={send}
      close={close}
    />
  );
}

/** What Mia sees while her question is with Dra. Cruz. */
export function AskedCard({ text }: { text: string }) {
  return (
    <div role="status">
      <p className="text-[18px]">Doc, may tanong si Mia:</p>
      <p className="mt-1 max-h-[220px] overflow-y-auto text-[21px] leading-[1.45] font-semibold wrap-anywhere">“{text}”</p>
      <p className="mt-3 text-quiet">Hinihintay natin ang sagot ni Doc.</p>
    </div>
  );
}

export const SAVED_LINE = "Sasagutin ni Doc ang tanong mo sa ibang araw. Naka-save na ito.";

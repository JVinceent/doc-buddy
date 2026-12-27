import { Icon } from "../icons";
import { Mascot } from "../mascot/Mascot";

const ROW = "flex min-h-[84px] items-center gap-[18px] rounded-[28px] px-6 py-3 leading-[1.35]";
const MOBILE = [
  { tel: "09190571553", name: "0919-057-1553" },
  { tel: "09178998727", name: "0917-899-8727" },
];

/**
 * Crisis help. Everything here is fixed text, so it needs no key, no server and no AI.
 * `body` is for chest pain, trouble breathing or fainting: 911 and the nearest ER come first.
 * `close` is how the reader leaves: a button in a pop-up, or a link on the page.
 */
export function HelpNow({ body = false, close, done }: { body?: boolean; close: React.ReactNode; done: React.ReactNode }) {
  return (
    <div className="paint flex min-h-svh flex-col overflow-hidden">
      <div className="relative mx-auto h-[272px] w-full max-w-[480px] flex-none short:h-[172px]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[300px] overflow-hidden">
          <Mascot feeling="listen" viewBox="0 0 2048 2048" className="absolute top-6 right-[-144px] size-[540px] short:top-4 short:right-[-90px] short:size-[340px]" />
        </div>
        <div className="relative px-5 pt-5">
          {close}
          <h1 className="mt-9 ml-1 w-[150px] text-[28px] leading-[1.24] tracking-[-0.01em] short:mt-3 short:text-[24px]">
            {body ? (
              "Humingi ng tulong ngayon."
            ) : (
              <>
                Hindi ka <span className="whitespace-nowrap">mag-isa.</span>
              </>
            )}
          </h1>
        </div>
      </div>
      <div className="relative flex flex-1 flex-col rounded-t-[32px] bg-white">
        <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-3 px-4 pt-6 pb-6 short:pt-4 short:pb-3">
          <Call tel="911" title="Tumawag sa 911" note="Kapag nasa panganib ka ngayon" icon="warning" look="bg-danger text-white" />
          {body && (
            <>
              <p className={`${ROW} bg-page text-danger`}>
                <Icon name="hospital" size={28} />
                <Words title="Pumunta sa pinakamalapit na ER" note="Magpasama ka kung kaya" />
              </p>
              <h2 className="mt-2 px-2 text-[17px]">Kung kailangan mo rin ng kausap</h2>
            </>
          )}
          <Call tel="1553" title="Tumawag sa 1553" note="NCMH Crisis Hotline" icon="phone" look="bg-press text-white" />
          <div className={`${ROW} bg-pale text-press-dark`}>
            <Icon name="phone" size={28} />
            <div>
              <p className="text-[16px]">Kung cellphone ang gamit mo:</p>
              {MOBILE.map(({ tel, name }) => (
                <a key={tel} href={`tel:${tel}`} className="flex min-h-12 items-center font-title text-[20px] font-bold">
                  {name}
                </a>
              ))}
            </div>
          </div>
          <div className="mt-auto flex flex-col">{done}</div>
        </div>
      </div>
    </div>
  );
}

type CallProps = { tel: string; title: string; note: string; icon: "warning" | "phone"; look: string };

const Call = ({ tel, title, note, icon, look }: CallProps) => (
  <a href={`tel:${tel}`} className={`${ROW} ${look}`}>
    <Icon name={icon} size={28} />
    <Words title={title} note={note} />
  </a>
);

const Words = ({ title, note }: { title: string; note: string }) => (
  <span>
    <strong className="block font-title text-[20px]">{title}</strong>
    <span className="block text-[16px]">{note}</span>
  </span>
);

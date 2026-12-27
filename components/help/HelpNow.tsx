import { Fragment } from "react";
import { DemoLabel } from "../DemoLabel";
import { Icon } from "../icons";
import { Mascot } from "../mascot/Mascot";

const NUMBERS = [
  { tel: "911", title: "Tumawag sa 911", note: "Kapag nasa panganib ka ngayon", icon: "warning", look: "bg-danger text-white" },
  { tel: "1553", title: "Tumawag sa 1553", note: "NCMH Crisis Hotline", icon: "phone", look: "bg-press text-white" },
  { tel: "09190571553", title: "0919-057-1553", note: "NCMH, para sa cellphone", icon: "phone", look: "bg-pale text-press-dark" },
  { tel: "09178998727", title: "0917-899-8727", note: "NCMH, para sa cellphone", icon: "phone", look: "bg-pale text-press-dark" },
] as const;

/**
 * Crisis help. Everything here is fixed text, so it needs no key, no server and no AI.
 * `body` is for chest pain, trouble breathing or fainting: 911 and the nearest ER come first.
 * `close` is how the reader leaves: a button in a pop-up, or a link on the page.
 */
export function HelpNow({ body = false, close, done }: { body?: boolean; close: React.ReactNode; done: React.ReactNode }) {
  return (
    <div className="paint flex min-h-svh flex-col overflow-hidden">
      <div className="relative mx-auto h-[196px] w-full max-w-[480px] flex-none">
        <Mascot feeling="listen" viewBox="330 150 1388 1004" className="pointer-events-none absolute top-6 -right-14 h-[232px] w-[320px]" />
        <div className="relative px-5 pt-5">
          {close}
          <h1 className="mt-5 ml-1 w-[150px] text-[28px] leading-[1.24] tracking-[-0.01em]">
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
      <div className="relative flex-1 rounded-t-[32px] bg-white">
        <div className="mx-auto flex max-w-[480px] flex-col gap-2.5 px-4 pt-5 pb-4">
          {NUMBERS.map(({ tel, title, note, icon, look }) => (
            <Fragment key={tel}>
              <a href={`tel:${tel}`} className={`flex min-h-[72px] items-center gap-4 rounded-[28px] px-6 py-2 leading-[1.35] ${look}`}>
                <Icon name={icon} size={28} />
                <span>
                  <strong className="block font-title text-[20px]">{title}</strong>
                  <span className="block text-[16px]">{note}</span>
                </span>
              </a>
              {body && tel === "911" && (
                <>
                  <p className="flex min-h-[72px] items-center gap-4 rounded-[28px] bg-page px-6 py-2 leading-[1.35] text-danger">
                    <Icon name="hospital" size={28} />
                    <span>
                      <strong className="block font-title text-[20px]">Pumunta sa pinakamalapit na ER</strong>
                      <span className="block text-[16px]">Magpasama ka kung kaya</span>
                    </span>
                  </p>
                  <h2 className="mt-3 px-2 text-[17px]">Kung kailangan mo rin ng kausap</h2>
                </>
              )}
            </Fragment>
          ))}
          {done}
          <DemoLabel className="text-center" />
        </div>
      </div>
    </div>
  );
}

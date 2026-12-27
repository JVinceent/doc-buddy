import Link from "next/link";
import { Name, PatientScreen } from "./PatientScreen";

/** The key opens nothing: it was mistyped, it is the other side's, or the demo has ended. */
export function PatientGone() {
  return (
    <PatientScreen start={<Name />}>
      <h2 className="text-[26px] leading-[1.24]">Wala na ang demo na ito.</h2>
      <p className="mt-2 mb-6 text-[18px]">Puwede kang magsimula ulit. Bukas pa rin ang Tulong sa itaas.</p>
      <Link href="/" target="_top" className="btn-main mt-auto">
        Bumalik sa simula
      </Link>
    </PatientScreen>
  );
}

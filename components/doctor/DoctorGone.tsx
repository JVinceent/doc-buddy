import Link from "next/link";
import { DoctorScreen } from "./DoctorScreen";

export function DoctorGone() {
  return (
    <DoctorScreen title="This demo has ended.">
      <p className="mb-6 text-[18px]">You can start a new one from the first page.</p>
      <Link href="/" target="_top" className="btn-main w-fit">
        Back to the start
      </Link>
    </DoctorScreen>
  );
}

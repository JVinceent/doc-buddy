export type DemoKeys = { patientKey: string; doctorKey: string };

const NAME = "doc-buddy-demo";
const listeners = new Set<() => void>();

/** Both keys stay in this tab only. They never go into an address that opens both sides. */
export function saveKeys(keys: DemoKeys) {
  sessionStorage.setItem(NAME, JSON.stringify({ patientKey: keys.patientKey, doctorKey: keys.doctorKey }));
  listeners.forEach((tell) => tell());
}

/** Logging out. The next log in starts a new demo. */
export function forgetKeys() {
  sessionStorage.removeItem(NAME);
  listeners.forEach((tell) => tell());
}

export const readKeys = () => sessionStorage.getItem(NAME);

export function watchKeys(tell: () => void) {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
}

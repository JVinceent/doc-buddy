"use client";

import { createContext, useContext } from "react";
import { SAMPLE_NAME } from "@/lib/words";

const Name = createContext(SAMPLE_NAME);

/** Around every page of a consult, so each screen can say the patient's own name. */
export const NameProvider = ({ name, children }: { name: string; children: React.ReactNode }) => <Name value={name}>{children}</Name>;

export const useName = () => useContext(Name);

/** For the doctor. Only Mika has an age, because the sign-up form doesn't ask for one. */
export const withAge = (name: string) => (name === SAMPLE_NAME ? `${name}, 20` : name);

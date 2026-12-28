"use client";

import { HelpButton } from "./help/HelpProvider";
import { type Tip, Tour } from "./Tour";

const TIPS: readonly Tip[] = [
  { at: "mood", says: "Tap a face to tell me how you are.", room: [6, 8, 8] },
  { at: "chat", says: "Talk to me here, even in the middle of the night.", room: [-3, -4, 12] },
  { at: "help", says: "If you’re not okay, come here right away.", room: [8, 8, 8] },
];

/** Three tips over the real Home. Closing them leaves her on the same page. Help keeps working the whole time. */
export const Tips = ({ close }: { close: () => void }) => <Tour tips={TIPS} close={close} done="Start" help={<HelpButton />} />;

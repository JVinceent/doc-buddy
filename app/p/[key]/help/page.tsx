import Link from "next/link";
import { HelpNow } from "@/components/help/HelpNow";
import { Icon } from "@/components/icons";

/** Help now never looks the key up, so it opens for anyone, with any key. */
export default async function Help({ params }: PageProps<"/p/[key]/help">) {
  const back = `/p/${encodeURIComponent((await params).key)}/today`;
  return (
    <main>
      <HelpNow
        close={
          <Link href={back} aria-label="Close" className="flex size-11 items-center justify-center rounded-full bg-white text-press-dark">
            <Icon name="close" size={22} />
          </Link>
        }
        done={
          <Link href={back} className="btn-text">
            I’m okay now
          </Link>
        }
      />
    </main>
  );
}

import { Icon } from "@/components/icon";
import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>This shelf is empty</h1>
      <p className="mt-4 mb-7">The page is gone, or its owner keeps it closed.</p>
      <Link href="/explore" className="b [--c:var(--yel)]">
        <Icon name="eye" />
        Explore collections
      </Link>
    </>
  );
}

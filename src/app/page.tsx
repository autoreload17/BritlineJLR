import { randomUUID } from "node:crypto";
import Home from "./Home";

export const dynamic = "force-dynamic";

export default function Page() {
  // Native form resubmissions carry the original key, even without JavaScript.
  return <Home submissionId={randomUUID()} />;
}

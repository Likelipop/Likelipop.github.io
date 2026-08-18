import { Terminal } from "@/components/Terminal/Terminal";
import { getVirtualRootFS } from "@/lib/os/virtualRootScanner";

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const vfs = getVirtualRootFS();

  return (
    <Terminal initialVFS={vfs} />
  );
}

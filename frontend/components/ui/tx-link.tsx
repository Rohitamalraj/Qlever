import { ExternalLink } from "lucide-react";
import { explorerTx } from "@/hooks/use-qlever";

/** Small link to a transaction on the QoreChain explorer. */
export function TxLink({ hash, label }: { hash: string | null; label: string }) {
  if (!hash) return null;
  return (
    <a
      href={explorerTx(hash)}
      target="_blank"
      rel="noopener noreferrer"
      title={hash}
      className="inline-flex items-center gap-1 font-mono text-[10px] text-teal-700 hover:text-teal-900 hover:underline"
    >
      {label} <ExternalLink className="w-3 h-3" />
    </a>
  );
}

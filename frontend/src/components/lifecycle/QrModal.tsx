import { useEffect, useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { api } from "../../lib/api";
import type { AssetDetail } from "../../types/models";
import { AssetTagChip } from "../ui/AssetTagChip";
import { Download } from "lucide-react";

export function QrModal({ asset, onClose }: { asset: AssetDetail; onClose: () => void }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string;
    api.get(`/assets/${asset.id}/qr_code/`, { responseType: "blob" }).then((res) => {
      objectUrl = URL.createObjectURL(res.data);
      setSrc(objectUrl);
    });
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [asset.id]);

  return (
    <Modal open onClose={onClose} title="Asset QR code" size="sm">
      <div className="text-center">
        {/* Printable label mock — mirrors the physical sticker described in Guide §17 */}
        <div className="inline-block border-2 border-ink-900 rounded-lg p-5 bg-white">
          {src ? (
            <img src={src} alt={`QR code for ${asset.asset_tag}`} className="w-44 h-44 mx-auto" />
          ) : (
            <div className="w-44 h-44 grid place-items-center text-ink-300 text-xs">Generating…</div>
          )}
          <div className="mt-3">
            <AssetTagChip tag={asset.asset_tag} />
          </div>
          <p className="text-xs text-ink-500 mt-2 max-w-[176px] mx-auto">{asset.asset_name}</p>
        </div>

        <p className="text-xs text-ink-400 mt-4">
          Scanning this code opens this asset's live record — status, holder, and condition, straight from the registry.
        </p>

        {src && (
          <a href={src} download={`${asset.asset_tag}.png`}>
            <Button variant="secondary" className="mt-4">
              <Download size={15} /> Download PNG
            </Button>
          </a>
        )}
      </div>
    </Modal>
  );
}

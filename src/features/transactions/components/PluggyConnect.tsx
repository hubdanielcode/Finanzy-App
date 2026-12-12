"use client";

import { useEffect } from "react";
import { supabase } from "../../../../supabase/supabase";

interface PluggyConnectProps {
  onSuccess: (accountId: string) => void;
  onError: (errorMessage: string) => void;
  onClose: () => void;
}

const PluggyConnect: React.FC<PluggyConnectProps> = ({
  onSuccess,
  onError,
  onClose,
}) => {
  useEffect(() => {
    let cancelled = false;
    let widget: { init: () => void; destroy?: () => void } | null = null;

    const initWidget = async () => {
      const { data, error } = await supabase.functions.invoke("pluggy-auth");
      if (cancelled) return;

      if (error || !data?.connectToken) {
        onError("Erro ao obter connectToken!");
        return;
      }

      const { PluggyConnect: PluggyConnectSDK } =
        await import("pluggy-connect-sdk");
      if (cancelled) return;

      widget = new PluggyConnectSDK({
        connectToken: data.connectToken,
        onSuccess: async (itemData: { item: { id: string } }) => {
          const itemId = itemData.item.id;
          const { data: syncData, error: syncError } =
            await supabase.functions.invoke("pluggy-sync", {
              body: { action: "resolve-account", itemId },
            });

          if (syncError || !syncData?.accountId) {
            onError("Erro ao conectar conta bancária!");
            return;
          }

          onSuccess(syncData.accountId);
        },
        onError: (error: { message: string }) => {
          onError(error.message);
        },
        onClose: () => {
          onClose();
        },
      });

      widget.init();
    };

    initWidget();

    return () => {
      cancelled = true;
      widget?.destroy?.();
    };
  }, [onSuccess, onError, onClose]);

  return null;
};
export { PluggyConnect };

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

import { useAuth } from "@/contexts/AuthContext";
import type { Database } from "@/integrations/supabase/types";

type DeliverableRow = Database["public"]["Tables"]["module_deliverables"]["Row"];

export type StudentFeedbackRow = DeliverableRow & {
  reviewer_name?: string | null;
};

const seenKey = (deliverableId: string, reviewedAt: string) =>
  `feedback-seen:${deliverableId}:${reviewedAt}`;

/** marca como visto (localStorage) */
export const markFeedbackSeen = (deliverableId: string, reviewedAt: string | null) => {
  if (!reviewedAt || typeof window === "undefined") return;
  try {
    localStorage.setItem(seenKey(deliverableId, reviewedAt), "1");
  } catch {
    /* ignore */
  }
};

const isSeen = (deliverableId: string, reviewedAt: string | null) => {
  if (!reviewedAt || typeof window === "undefined") return true;
  try {
    return localStorage.getItem(seenKey(deliverableId, reviewedAt)) === "1";
  } catch {
    return true;
  }
};

/**
 * busca todos os feedbacks revisados do aluno + um sinal "tem novo?".
 * usado por FeedbackBadge e pelo card no topo de Modulo.tsx.
 */
export function useStudentFeedback(opts?: { moduleId?: string | null }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // realtime: revisão, pedido de ajuste e mensagem do educador criam uma
  // notificação, então ouvimos notifications. ouvir module_deliverables
  // entregava uma mensagem a cada autosave do rascunho.
  // o nome do canal é único por montagem: duas instâncias do hook na mesma tela
  // (ex: card de feedback + badge da nav) não podem reusar o mesmo tópico, senão
  // a segunda tenta registrar callback num canal já assinado e lança exceção.
  useEffect(() => {
    if (!user) return;
    let channel: RealtimeChannel | null = null;
    try {
      channel = supabase
        .channel(`student-feedback-${user.id}-${Math.random().toString(36).slice(2)}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            queryClient.invalidateQueries({ queryKey: ["student-feedback"] });
            queryClient.invalidateQueries({ queryKey: ["module-deliverable-status"] });
          },
        )
        .subscribe();
    } catch (e) {
      // tempo real é conforto, nunca requisito de render
      console.warn("[useStudentFeedback] tempo real indisponível", e);
      channel = null;
    }
    return () => {
      if (!channel) return;
      try {
        void supabase.removeChannel(channel);
      } catch (e) {
        console.warn("[useStudentFeedback] falha ao remover canal", e);
      }
    };
  }, [user, queryClient]);

  const { moduleId = null } = opts ?? {};
  const [tick, setTick] = useState(0);

  // escuta storage entre abas pra atualizar badge
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      if (e.key?.startsWith("feedback-seen:")) setTick((t) => t + 1);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["student-feedback", user?.id, moduleId],
    enabled: !!user,
    queryFn: async () => {
      const q = supabase
        .from("module_deliverables")
        .select("*")
        .eq("user_id", user!.id)
        .not("reviewed_at", "is", null);
      const { data: rows, error } = moduleId ? await q.eq("module_id", moduleId) : await q;
      if (error) throw error;
      const list = (rows ?? []) as DeliverableRow[];
      const reviewerIds = Array.from(
        new Set(list.map((r) => r.reviewer_id).filter(Boolean) as string[]),
      );
      if (reviewerIds.length === 0) return list as StudentFeedbackRow[];
      const { data: profs } = await supabase
        .from("profiles_public")
        .select("user_id, display_name, nickname")
        .in("user_id", reviewerIds);
      const profMap = new Map<string, { display_name: string | null; nickname: string | null }>(
        (profs ?? []).map((p) => [p.user_id, p]),
      );
      return list.map((r) => ({
        ...r,
        reviewer_name: r.reviewer_id
          ? profMap.get(r.reviewer_id)?.display_name ??
            profMap.get(r.reviewer_id)?.nickname ??
            null
          : null,
      })) as StudentFeedbackRow[];
    },
  });

  const unseen = (data ?? []).filter((d) => !isSeen(d.id, d.reviewed_at));
  // depende de tick pra re-render quando alguém marca como visto
  void tick;

  return {
    feedbacks: data ?? [],
    unseen,
    hasUnseen: unseen.length > 0,
    isLoading,
    refetch,
  };
}

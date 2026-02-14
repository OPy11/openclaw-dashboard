"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Mail,
  Phone,
  MessageSquare,
  Send,
  Hash,
  ArrowRight,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { cn, formatRelativeTime, truncate } from "@/lib/utils";

interface Client {
  name: string;
  status: string;
  contacts?: string;
  lastInteraction?: string;
  nextAction?: string;
  email?: string;
  telegram?: string;
  discord?: string;
  company?: string;
  body?: string;
  filename?: string;
}

interface ClientsData {
  clients: Client[];
}

type StageKey = "prospect" | "contacted" | "meeting" | "proposal" | "active";

const pipelineStages: {
  key: StageKey;
  label: string;
  variant: "muted" | "accent" | "warning" | "default" | "success";
  accentColor: string;
}[] = [
  {
    key: "prospect",
    label: "محتمل",
    variant: "muted",
    accentColor: "bg-white/20",
  },
  {
    key: "contacted",
    label: "تم التواصل",
    variant: "accent",
    accentColor: "bg-accent",
  },
  {
    key: "meeting",
    label: "اجتماع",
    variant: "warning",
    accentColor: "bg-warning",
  },
  {
    key: "proposal",
    label: "عرض",
    variant: "default",
    accentColor: "bg-primary",
  },
  {
    key: "active",
    label: "نشط",
    variant: "success",
    accentColor: "bg-success",
  },
];

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

function normalizeStatus(status: string): StageKey {
  const lower = status.toLowerCase().trim();
  const map: Record<string, StageKey> = {
    prospect: "prospect",
    lead: "prospect",
    new: "prospect",
    contacted: "contacted",
    "follow-up": "contacted",
    followup: "contacted",
    meeting: "meeting",
    scheduled: "meeting",
    proposal: "proposal",
    negotiation: "proposal",
    active: "active",
    client: "active",
    retained: "active",
  };
  return map[lower] || "prospect";
}

function parseContactInfo(client: Client): {
  email?: string;
  telegram?: string;
  discord?: string;
  phone?: string;
} {
  const result: { email?: string; telegram?: string; discord?: string; phone?: string } = {};

  if (client.email) result.email = client.email;
  if (client.telegram) result.telegram = client.telegram;
  if (client.discord) result.discord = client.discord;

  // Parse contacts string for additional info
  if (client.contacts) {
    const contacts = client.contacts;
    if (contacts.includes("@") && !result.email) {
      const emailMatch = contacts.match(/[\w.-]+@[\w.-]+/);
      if (emailMatch) result.email = emailMatch[0];
    }
    if (contacts.toLowerCase().includes("telegram") && !result.telegram) {
      result.telegram = "available";
    }
    if (contacts.toLowerCase().includes("discord") && !result.discord) {
      result.discord = "available";
    }
  }

  return result;
}

function ColumnSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 2 }).map((_, i) => (
        <div
          key={i}
          className="rounded-[18px] bg-white/[0.03] border border-white/[0.06] p-3 space-y-2"
        >
          <Skeleton className="h-3.5 w-2/3" />
          <Skeleton className="h-2.5 w-1/2" />
          <div className="flex gap-1.5 pt-1">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-4 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ClientCard({
  client,
  index,
}: {
  client: Client;
  index: number;
}) {
  const contactInfo = parseContactInfo(client);
  const hasContacts =
    contactInfo.email || contactInfo.telegram || contactInfo.discord;

  return (
    <GlassCard index={index} padding="sm" hoverable className="group">
      <div className="space-y-2">
        {/* Name and company */}
        <div>
          <h4 className="text-sm font-medium text-foreground/85 leading-snug truncate">
            {client.name}
          </h4>
          {client.company && (
            <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
              {client.company}
            </p>
          )}
        </div>

        {/* Contact icons */}
        {hasContacts && (
          <div className="flex items-center gap-1">
            {contactInfo.email && (
              <div
                className="w-5 h-5 rounded-md bg-white/[0.04] flex items-center justify-center"
                title={contactInfo.email}
              >
                <Mail className="w-2.5 h-2.5 text-white/30" />
              </div>
            )}
            {contactInfo.telegram && (
              <div
                className="w-5 h-5 rounded-md bg-accent/[0.06] flex items-center justify-center"
                title="Telegram"
              >
                <Send className="w-2.5 h-2.5 text-accent/40" />
              </div>
            )}
            {contactInfo.discord && (
              <div
                className="w-5 h-5 rounded-md bg-white/[0.04] flex items-center justify-center"
                title="Discord"
              >
                <Hash className="w-2.5 h-2.5 text-white/30" />
              </div>
            )}
          </div>
        )}

        {/* Last interaction */}
        {client.lastInteraction && (
          <p className="text-[10px] text-white/20">
            آخر تواصل: {client.lastInteraction}
          </p>
        )}

        {/* Next action */}
        {client.nextAction && (
          <div className="flex items-center gap-1 pt-0.5">
            <ArrowRight className="w-2.5 h-2.5 text-accent/50 shrink-0" />
            <p className="text-[10px] text-accent/60 leading-snug line-clamp-2">
              {client.nextAction}
            </p>
          </div>
        )}
      </div>
    </GlassCard>
  );
}

export function CrmView() {
  const { data, loading, error } = useApi<ClientsData>("/api/clients", {
    refreshInterval: 15000,
  });

  // Group clients by pipeline stage
  const grouped = useMemo(() => {
    const groups: Record<StageKey, Client[]> = {
      prospect: [],
      contacted: [],
      meeting: [],
      proposal: [],
      active: [],
    };

    if (!data?.clients) return groups;

    for (const client of data.clients) {
      const stage = normalizeStatus(client.status);
      groups[stage].push(client);
    }

    return groups;
  }, [data]);

  const totalClients = data?.clients?.length ?? 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
            خط سير العملاء
          </h1>
          <p className="text-[11px] sm:text-xs text-white/40 mt-0.5">
            {loading
              ? "جاري تحميل خط السير..."
              : `${totalClients} عميل عبر ${pipelineStages.length} مراحل`}
          </p>
        </div>
      </div>

      {/* Pipeline summary */}
      {!loading && data && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {pipelineStages.map((stage, i) => (
            <div key={stage.key} className="flex items-center shrink-0">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.05]">
                <div
                  className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    stage.accentColor
                  )}
                />
                <span className="text-[10px] font-medium text-white/40">
                  {stage.label}
                </span>
                <span className="text-[10px] font-semibold text-white/60 tabular-nums">
                  {grouped[stage.key].length}
                </span>
              </div>
              {i < pipelineStages.length - 1 && (
                <ArrowRight className="w-2.5 h-2.5 text-white/10 mx-0.5 shrink-0" />
              )}
            </div>
          ))}
        </motion.div>
      )}

      {/* Pipeline columns */}
      {error ? (
        <EmptyState
          icon={<Users className="w-4 h-4" />}
          title="خط السير غير متاح"
          description="تعذّر تحميل بيانات العملاء. ستتم إعادة المحاولة تلقائياً."
        />
      ) : (
        <div className="overflow-x-auto -mx-3 sm:-mx-5 px-3 sm:px-5 pb-2">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="flex gap-3 sm:gap-4 min-w-max lg:min-w-0 lg:grid lg:grid-cols-5"
          >
            {pipelineStages.map((stage) => (
              <motion.div
                key={stage.key}
                variants={fadeUp}
                className="w-56 lg:w-auto shrink-0 lg:shrink"
              >
                {/* Column header */}
                <div className="mb-3">
                  <div
                    className={cn(
                      "h-0.5 rounded-full mb-2.5",
                      stage.accentColor,
                      "opacity-40"
                    )}
                  />
                  <div className="flex items-center gap-2">
                    <h3 className="text-[11px] font-medium text-white/50 uppercase tracking-wider flex-1">
                      {stage.label}
                    </h3>
                    <Badge variant={stage.variant} size="sm">
                      {loading ? "-" : grouped[stage.key].length}
                    </Badge>
                  </div>
                </div>

                {/* Column body */}
                {loading ? (
                  <ColumnSkeleton />
                ) : grouped[stage.key].length === 0 ? (
                  <div className="rounded-[18px] border border-dashed border-white/[0.06] p-5">
                    <p className="text-[10px] text-white/12 text-center">
                      لا يوجد عملاء
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {grouped[stage.key].map((client, i) => (
                      <ClientCard
                        key={`${stage.key}-${client.name}-${i}`}
                        client={client}
                        index={i}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}
    </div>
  );
}

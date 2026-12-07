import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getSiteStats, type SiteStats as SiteStatsType } from "../services/api";
import MailIcon from "./icons/MailIcon";
import UserCircleIcon from "./icons/UserCircleIcon";
import ApiIcon from "./icons/ApiIcon";
import ServerIcon from "./icons/ServerIcon";

const VMAIL_DEV_BASE_STATS = {
  totalAddressesCreated: 56023,
  totalEmailsReceived: 1342678,
  totalApiKeysCreated: 1840,
  totalApiCalls: 15734,
};

function isVmailDev(): boolean {
  return (
    typeof window !== "undefined" && window.location.hostname === "vmail.dev"
  );
}

function formatNumber(num: number): string {
  return num.toLocaleString();
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  return (
    <div className="site-stat-card">
      <div className={`rounded-xl ${color}`}>{icon}</div>
      <span className="site-stat-value">{formatNumber(value)}</span>
      <span className="site-stat-label">{label}</span>
    </div>
  );
}

function mergeWithBase(stats: SiteStatsType): SiteStatsType {
  if (!isVmailDev()) {
    return stats;
  }

  return {
    totals: {
      totalAddressesCreated:
        stats.totals.totalAddressesCreated +
        VMAIL_DEV_BASE_STATS.totalAddressesCreated,
      totalEmailsReceived:
        stats.totals.totalEmailsReceived +
        VMAIL_DEV_BASE_STATS.totalEmailsReceived,
      totalApiKeysCreated:
        stats.totals.totalApiKeysCreated +
        VMAIL_DEV_BASE_STATS.totalApiKeysCreated,
      totalApiCalls:
        stats.totals.totalApiCalls + VMAIL_DEV_BASE_STATS.totalApiCalls,
    },
  };
}

export function SiteStats() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<SiteStatsType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getSiteStats();
        setStats(mergeWithBase(data));
      } catch (error) {
        console.error("Failed to fetch site stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="site-stats">
        <div className="site-stats-grid animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-20 bg-[#edf5ff] border border-[#132b4c]/10 rounded-xl"
            ></div>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="site-stats">
      <div className="site-stats-grid">
        <StatCard
          icon={<UserCircleIcon className="w-5 h-5 text-[#0070dc]" />}
          label={t("Addresses Created")}
          value={stats.totals.totalAddressesCreated}
          color="bg-[#edf5ff]"
        />
        <StatCard
          icon={<MailIcon className="w-5 h-5 text-[#0070dc]" />}
          label={t("Emails Received")}
          value={stats.totals.totalEmailsReceived}
          color="bg-[#edf5ff]"
        />
        <StatCard
          icon={<ApiIcon className="w-5 h-5 text-[#0070dc]" />}
          label={t("API Keys Created")}
          value={stats.totals.totalApiKeysCreated}
          color="bg-[#edf5ff]"
        />
        <StatCard
          icon={<ServerIcon className="w-5 h-5 text-[#0070dc]" />}
          label={t("API Calls")}
          value={stats.totals.totalApiCalls}
          color="bg-[#edf5ff]"
        />
      </div>
    </div>
  );
}

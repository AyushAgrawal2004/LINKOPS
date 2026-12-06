import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { StatsCards } from '../components/StatsCards';
import { CreateUrlForm } from '../components/CreateUrlForm';
import { UrlTable } from '../components/UrlTable';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { Toast } from '../components/Toast';
import { TypewriterText } from '../components/TypewriterText';
import { urlService } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [urls, setUrls] = useState([]);
  const [stats, setStats] = useState({ totalUrls: 0, activeUrls: 0, totalClicks: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const [urlToDelete, setUrlToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  const fetchDashboardData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    setFetchError('');

    try {
      const [urlsRes, statsRes] = await Promise.all([
        urlService.getUrls(),
        urlService.getStats(),
      ]);
      setUrls(urlsRes.urls || []);
      setStats(statsRes.stats || { totalUrls: 0, activeUrls: 0, totalClicks: 0 });
    } catch (err) {
      setFetchError(
        err.response?.data?.message || 'Unable to load your dashboard data.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    const handleFocus = () => {
      fetchDashboardData({ silent: true });
    };
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [fetchDashboardData]);

  const handleCreateUrl = async (originalUrl) => {
    const data = await urlService.createUrl(originalUrl);
    await fetchDashboardData({ silent: true });
    showToast('Short URL created');
    return data.url;
  };

  const handleConfirmDelete = async (id) => {
    setDeleting(true);
    try {
      await urlService.deleteUrl(id);
      setUrlToDelete(null);
      await fetchDashboardData({ silent: true });
      showToast('Short URL deleted');
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to delete URL.',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleCopied = () => {
    showToast('Copied to clipboard');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div
          className="nothing-panel-strong rounded-3xl px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-panel-in"
          style={{ animationDelay: '40ms' }}
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#DBE0EB]/60 min-h-[1rem]">
              <TypewriterText
                phrases={[
                  'SYS // CONSOLE ONLINE',
                  'MONGODB // SYNCED & READY',
                  '302 ROUTING // ZERO LATENCY',
                  'CLICK TELEMETRY // STREAMING',
                ]}
                speed={22}
                deleteSpeed={12}
                pauseMs={1000}
              />
            </p>
            <h1 className="font-dot text-2xl sm:text-3xl font-bold tracking-wide text-[#DBE0EB] uppercase mt-1 min-h-[2.25rem]">
              <TypewriterText
                phrases={[
                  'Link Dashboard',
                  'Shorten & Track',
                  'URL Matrix Ops',
                ]}
                speed={28}
                deleteSpeed={15}
                pauseMs={1500}
                keepCursor
              />
            </h1>
          </div>

          <Link
            to="/profile"
            title="Open Edit Profile"
            className="liquid-glass-subtle inline-flex items-center gap-2.5 px-4 py-2 rounded-full hover:border-white/35 transition-all self-start sm:self-auto"
          >
            <span className="w-2 h-2 rounded-full bg-[#D71921] animate-pulse-red" />
            <span className="text-[11px] uppercase tracking-[0.14em] text-[#DBE0EB]/75">
              OPERATOR: <strong className="text-[#DBE0EB]">{user?.name}</strong>
            </span>
          </Link>
        </div>

        {fetchError && (
          <div className="nothing-panel-strong flex items-center gap-2.5 text-xs text-[#DBE0EB] border-[#D71921]/50 rounded-2xl px-4 py-3 animate-panel-in">
            <AlertCircle className="w-4 h-4 text-[#D71921] shrink-0" />
            <span>{fetchError}</span>
          </div>
        )}

        <StatsCards stats={stats} loading={loading} />

        <CreateUrlForm onCreateUrl={handleCreateUrl} onCopy={handleCopied} />

        <UrlTable
          urls={urls}
          loading={loading}
          refreshing={refreshing}
          onRefresh={() => fetchDashboardData({ silent: true })}
          onRequestDelete={(url) => setUrlToDelete(url)}
          onCopy={handleCopied}
        />
      </div>

      <ConfirmDeleteModal
        url={urlToDelete}
        deleting={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setUrlToDelete(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </DashboardLayout>
  );
};

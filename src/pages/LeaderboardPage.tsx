import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Trophy, Medal, Award } from 'lucide-react';

interface LeaderboardEntry {
  user_id: string;
  display_name: string;
  total_points: number;
}

const rankIcons = [Trophy, Medal, Award];
const rankColors = ['text-yellow-500', 'text-gray-400', 'text-amber-600'];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('user_id, display_name, total_points')
        .order('total_points', { ascending: false })
        .limit(50);
      setEntries((data as LeaderboardEntry[]) || []);
      setLoading(false);
    };
    fetchLeaderboard();
  }, []);

  const userRank = entries.findIndex((e) => e.user_id === user?.id) + 1;

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-2xl font-bold">Leaderboard</h1>

      {userRank > 0 && (
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-center">
          <div className="text-sm text-muted-foreground">Your Rank</div>
          <div className="text-3xl font-black text-primary">#{userRank}</div>
          <div className="text-sm font-medium">
            {entries[userRank - 1]?.total_points ?? 0} points
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading…</div>
      ) : entries.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Trophy className="w-14 h-14 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No entries yet</p>
          <p className="text-sm">Scan items to earn points and climb the leaderboard!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry, i) => {
            const isCurrentUser = entry.user_id === user?.id;
            const RankIcon = rankIcons[i] || null;
            return (
              <div
                key={entry.user_id}
                className={`flex items-center gap-3 rounded-xl p-3 border ${
                  isCurrentUser ? 'bg-primary/5 border-primary/20' : 'bg-card'
                }`}
              >
                <div className="w-8 text-center font-bold text-lg">
                  {RankIcon ? (
                    <RankIcon className={`w-6 h-6 mx-auto ${rankColors[i]}`} />
                  ) : (
                    <span className="text-muted-foreground">{i + 1}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">
                    {entry.display_name || 'Anonymous'}
                    {isCurrentUser && <span className="text-primary ml-1">(you)</span>}
                  </div>
                </div>
                <div className="font-bold text-primary">{entry.total_points}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

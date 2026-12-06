'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import type { PendingVideo } from '../mock';
import { approveVideo, rejectVideo } from './actions';
import styles from '../../backoffice.module.css';

const PLATFORM_LABEL: Record<PendingVideo['platform'], string> = {
  youtube: 'YouTube',
  tiktok: 'TikTok',
  instagram: 'Instagram',
};

export function ModerationQueue({ initial }: { initial: PendingVideo[] }) {
  const [queue, setQueue] = useState(initial);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const decide = (video: PendingVideo, decision: 'approve' | 'reject') => {
    setPendingId(video.id);
    startTransition(async () => {
      const action = decision === 'approve' ? approveVideo : rejectVideo;
      const result = await action(video.id);
      if (result.ok) {
        setQueue((q) => q.filter((v) => v.id !== video.id));
      }
      setPendingId(null);
    });
  };

  if (queue.length === 0) {
    return <div className={styles.queueDone}>File vide — tout est traité.</div>;
  }

  return (
    <div className={styles.queue}>
      {queue.map((video) => {
        const busy = isPending && pendingId === video.id;
        return (
          <article key={video.id} className={styles.queueCard}>
            <div className={styles.queuePreview}>
              <span className={styles.queuePlatform}>{PLATFORM_LABEL[video.platform]}</span>
              <Icon name="play" size={34} />
            </div>
            <div className={styles.queueBody}>
              <strong>{video.detectedRecipe}</strong>
              <span className={styles.queueMeta}>
                {video.videoTitle} · {video.author}
              </span>
              <span className={styles.queueMeta}>
                {video.durationLabel} · {video.steps} étapes · {video.matchedIngredients} ingrédients
                reconnus
                {video.extras > 0 ? ` · ${video.extras} hors catalogue` : ''}
              </span>
              <span className={styles.queueMeta}>Importée {video.importedLabel}</span>
              <div className={styles.queueActions}>
                <Button
                  variant="success"
                  onClick={() => decide(video, 'approve')}
                  disabled={busy}
                >
                  Approuver
                </Button>
                <Button
                  variant="outline"
                  danger
                  onClick={() => decide(video, 'reject')}
                  disabled={busy}
                >
                  Rejeter
                </Button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

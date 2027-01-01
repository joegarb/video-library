import { Spinner } from '@heroui/react';
import { useCallback, useState, useEffect } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { type Video } from 'video-library-common';
import VideoCard from '../VideoCard/VideoCard';

const CARD_HEIGHT = 320;
const ROW_GAP = 16;

// Matches Tailwind's sm/lg/xl breakpoints.
function columnsForWidth(width: number) {
  if (width >= 1280) return 4;
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

interface VirtualizedVideoGridProps {
  videos: Video[];
  onLoadMore: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
}

export default function VirtualizedVideoGrid({
  videos,
  onLoadMore,
  hasNextPage,
  isFetchingNextPage,
}: VirtualizedVideoGridProps) {
  // Distance from the top of the page, which the window virtualizer needs.
  const [scrollMargin, setScrollMargin] = useState(0);
  const gridRef = useCallback((el: HTMLDivElement | null) => {
    if (el) setScrollMargin(el.offsetTop);
  }, []);
  const [columns, setColumns] = useState(() =>
    columnsForWidth(window.innerWidth),
  );

  useEffect(() => {
    const onResize = () => setColumns(columnsForWidth(window.innerWidth));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const rowCount = Math.ceil(videos.length / columns);
  const rowVirtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => CARD_HEIGHT + ROW_GAP,
    overscan: 5,
    scrollMargin,
  });
  const virtualRows = rowVirtualizer.getVirtualItems();
  const lastRowIndex = virtualRows.at(-1)?.index;

  // The last row is rendered once it is within the overscan of the viewport.
  useEffect(() => {
    if (lastRowIndex === rowCount - 1 && hasNextPage && !isFetchingNextPage) {
      onLoadMore();
    }
  }, [lastRowIndex, rowCount, hasNextPage, isFetchingNextPage, onLoadMore]);

  return (
    <div ref={gridRef} className="w-full">
      <div
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualRows.map((virtualRow) => {
          const startIndex = virtualRow.index * columns;
          const rowVideos = videos.slice(startIndex, startIndex + columns);

          return (
            <div
              key={virtualRow.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start - scrollMargin}px)`,
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              }}
              className="grid gap-4 p-2 mb-4"
            >
              {rowVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  title={video.title}
                  thumbnailUrl={video.thumbnail_url}
                  createdAt={new Date(video.created_at)}
                  tags={video.tags}
                />
              ))}
            </div>
          );
        })}
      </div>
      {isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <Spinner size="sm" label="Loading more..." />
        </div>
      )}
    </div>
  );
}

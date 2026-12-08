import { CalendarDays, MapPin } from 'lucide-react';
import { cn } from '~/shared/lib/cn';
import { type Meeting, formatMeetingWhen, hasMeeting } from '../model/meeting';

interface MeetingInfoProps {
  meeting: Meeting;
  /** compact: 목록 카드 안의 한 줄 · panel: 상세 화면의 강조 카드 */
  variant?: 'compact' | 'panel';
  className?: string;
}

/** 모임 날짜·시간·장소. 정해진 것이 없으면 아무것도 그리지 않는다. */
export function MeetingInfo({ meeting, variant = 'panel', className }: MeetingInfoProps) {
  if (!hasMeeting(meeting)) return null;
  const when = formatMeetingWhen(meeting);
  const isPanel = variant === 'panel';
  const iconClass = cn('shrink-0 text-primary', isPanel ? 'size-5' : 'size-3.5');

  return (
    <dl
      aria-label="모임"
      className={cn(
        isPanel
          ? 'flex flex-col gap-3 rounded-xl border border-primary/30 bg-card px-5 py-4 shadow-sm sm:flex-row sm:gap-8'
          : 'flex flex-col gap-1 text-xs text-muted-foreground',
        className,
      )}
    >
      {when !== null && (
        <div className="flex min-w-0 items-center gap-2">
          <dt>
            <CalendarDays className={iconClass} aria-hidden="true" />
            <span className="sr-only">모임 날짜</span>
          </dt>
          <dd className={cn('truncate', isPanel && 'font-semibold')}>{when}</dd>
        </div>
      )}
      {meeting.place !== '' && (
        <div className="flex min-w-0 items-center gap-2">
          <dt>
            <MapPin className={iconClass} aria-hidden="true" />
            <span className="sr-only">모임 장소</span>
          </dt>
          <dd className={cn('truncate', isPanel && 'font-semibold')}>{meeting.place}</dd>
        </div>
      )}
    </dl>
  );
}

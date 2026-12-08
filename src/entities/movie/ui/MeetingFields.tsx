import { FieldDescription, FieldLegend, FieldSet, InputField } from '~/shared/ui';
import type { MeetingDraftState } from '../model/useMeetingDraft';

interface MeetingFieldsProps {
  state: MeetingDraftState;
  disabled?: boolean;
}

/** 모임 날짜·시간·장소 입력 묶음. 상태는 useMeetingDraft 가 갖는다. */
export function MeetingFields({ state, disabled = false }: MeetingFieldsProps) {
  const { draft, errors, update } = state;
  return (
    <FieldSet className="gap-4">
      <FieldLegend className="text-lg font-bold">언제, 어디서 모일까요?</FieldLegend>
      <FieldDescription>모두 선택이에요. 비워 둬도 돼요.</FieldDescription>
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          label="모임 날짜"
          type="date"
          value={draft.date}
          error={errors.date}
          disabled={disabled}
          onChange={(event) => update('date', event.target.value)}
        />
        <InputField
          label="모임 시간"
          type="time"
          value={draft.time}
          error={errors.time}
          disabled={disabled}
          onChange={(event) => update('time', event.target.value)}
        />
      </div>
      <InputField
        label="모임 장소"
        placeholder="예) 강남 CGV 3관, 합정 카페 ‘필름’"
        value={draft.place}
        error={errors.place}
        disabled={disabled}
        onChange={(event) => update('place', event.target.value)}
      />
    </FieldSet>
  );
}

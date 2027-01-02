import {
  Button,
  Avatar,
  VisuallyHidden,
  Meta,
  IconCheck,
  IconClock,
  IconGlobe,
  IconPause,
  IconRepeat,
} from '@bloomlab/design-system';
import type { AccountState, Calendar, Slot } from '@bloomlab/simulator-core';
import { useState, type KeyboardEvent } from 'react';

import { HOST_REASONS, STATUS_TONE, APPOINTMENT_STATUS_LABELS } from './words';
import { clockTime, dayLabel, dayName, duration, type Day } from './week';
import styles from './calendar.module.css';

/**
 * The scheduling workspace (CAL-001).
 *
 * The learner's mental object here is time, so time is what the screen is: a run of days, each
 * showing what is already booked and what is still open, in the calendar's own zone. Everything
 * on it came from the shared availability engine — this draws the answer, it does not compute
 * one.
 *
 * A slot is a button, so choosing a time is one keyboard step and one 44-pixel tap. What is
 * booked is stated in words as well as position, and the host and the reason for the host are
 * printed rather than implied, because "why did it pick Theo" is the question round robin exists
 * to teach.
 */

const tone = (status: string) => {
  switch (STATUS_TONE[status]) {
    case 'positive':
      return 'success' as const;
    case 'caution':
      return 'warning' as const;
    case 'critical':
      return 'error' as const;
    default:
      return 'neutral' as const;
  }
};

function moveTime(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const times = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
  const current = times.findIndex((button) => button === event.target);
  if (current < 0) return;
  const last = times.length - 1;
  const target = {
    ArrowUp: current === 0 ? last : current - 1,
    ArrowDown: current === last ? 0 : current + 1,
    Home: 0,
    End: last,
  }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  times[target]?.focus();
}

export function Workspace({
  days,
  account,
  calendar,
  zone,
  chosen,
  onChoose,
  selectedAppointment,
  onSelectAppointment,
}: {
  days: Day[];
  account: AccountState;
  calendar: Calendar;
  zone: string;
  chosen: Slot | null;
  onChoose: (slot: Slot) => void;
  selectedAppointment: string | null;
  onSelectAppointment: (id: string) => void;
}) {
  const total = days.reduce((count, day) => count + day.slots.length, 0);
  const [focused, setFocused] = useState<Record<string, string>>({});
  const hosts = new Set(days.flatMap((day) => day.slots.map((slot) => slot.host_id)));
  const [visibleDay, showDay] = useState(0);
  const hostName = (id: Slot['host_id']) => (id ? (account.users[id]?.name ?? id) : 'No host');
  return (
    <div className={styles.workspace}>
      <div className={styles.summary} data-testid="calendar-summary">
        <Meta
          items={[
            { kind: 'chip', icon: <IconClock />, label: `${calendar.duration_minutes} min` },
            {
              kind: 'chip',
              icon: <IconRepeat />,
              label: `Every ${calendar.slot_interval_minutes} min`,
            },
            {
              kind: 'chip',
              icon: <IconPause />,
              label:
                calendar.pre_buffer_minutes === 0 && calendar.post_buffer_minutes === 0
                  ? 'No buffer'
                  : `${calendar.pre_buffer_minutes} before, ${calendar.post_buffer_minutes} after`,
            },
            {
              kind: 'chip',
              icon: <IconCheck />,
              label:
                calendar.minimum_notice_minutes === 0
                  ? 'Bookable now'
                  : `${duration(calendar.minimum_notice_minutes)} notice`,
            },
            { kind: 'chip', icon: <IconGlobe />, label: zone },
          ]}
        />
      </div>
      {hosts.size === 1 && (
        <div className={styles.host}>
          <Avatar name={hostName([...hosts][0]!)} />
          {hostName([...hosts][0]!)}
        </div>
      )}
      {total === 0 && (
        <p className={styles.empty} data-testid="calendar-no-slots">
          Nothing is bookable in the next {days.length} days. The working hours, the duration, the
          buffers, the minimum notice or the team are what decide that.
        </p>
      )}
      {total > 0 && (
        <p className={styles.note}>
          Tab between days. Use the up and down arrows to browse times, then press Enter to choose.
        </p>
      )}
      <div className={styles.dayPicker} aria-label="Choose a day" role="group">
        {days.map((day, i) => (
          <button
            type="button"
            key={day.date}
            aria-pressed={visibleDay === i}
            onClick={() => showDay(i)}
          >
            {dayName(day.weekday).slice(0, 2)}
            <b>{dayLabel(day.date).split(' ')[1]}</b>
          </button>
        ))}
      </div>
      <div className={styles.weekScroll} role="region" aria-label="Seven-day schedule" tabIndex={0}>
        <ol className={styles.week} data-testid="calendar-week">
          {days.map((day, dayIndex) => {
            const entries = [
              ...day.slots.map((slot) => ({ at: slot.starts_at, slot })),
              ...day.appointments.map((appointment) => ({
                at: appointment.starts_at,
                appointment,
              })),
            ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
            const target = entries.findIndex(
              (item) => ('slot' in item ? item.at : item.appointment.id) === focused[day.date],
            );
            const afternoon = (at: string) => clockTime(at, zone).endsWith('PM');
            return (
              <li data-current={visibleDay === dayIndex} className={styles.day} key={day.date}>
                <h3 className={styles.dayHead}>
                  <span className={styles.dayName}>
                    <span aria-hidden="true" data-day={dayName(day.weekday).slice(0, 3)} />
                    <VisuallyHidden>{dayName(day.weekday)}</VisuallyHidden>
                  </span>
                  <span className={styles.dayDate}>{dayLabel(day.date)}</span>
                </h3>
                <div
                  className={styles.slots}
                  role={entries.length ? 'toolbar' : 'group'}
                  aria-orientation={entries.length ? 'vertical' : undefined}
                  aria-label={`Schedule for ${dayName(day.weekday)} ${dayLabel(day.date)}`}
                  onKeyDown={moveTime}
                >
                  {entries.map((entry, i) => {
                    const first = !i || afternoon(entries[i - 1]!.at) !== afternoon(entry.at);
                    const heading = first ? (
                      <span className={styles.period}>
                        {afternoon(entry.at) ? 'Afternoon' : 'Morning'}
                      </span>
                    ) : null;
                    if ('appointment' in entry) {
                      const { appointment } = entry;
                      return (
                        <div key={appointment.id}>
                          {heading}
                          <button
                            type="button"
                            className={styles.bookedRow}
                            tabIndex={i === Math.max(0, target) ? 0 : -1}
                            onFocus={() =>
                              setFocused((prev) => ({ ...prev, [day.date]: appointment.id }))
                            }
                            aria-pressed={selectedAppointment === appointment.id}
                            onClick={() => onSelectAppointment(appointment.id)}
                            data-testid={`appointment-${appointment.id}`}
                          >
                            <span className={styles.bookedTime}>
                              {clockTime(appointment.starts_at, zone)}
                            </span>
                            <span className={styles.bookedWho}>
                              {account.contacts[appointment.contact_id]?.first_name ??
                                appointment.contact_id}
                            </span>
                            <span
                              className={styles.bookedStatus}
                              data-tone-status={tone(appointment.status)}
                            >
                              {APPOINTMENT_STATUS_LABELS[appointment.status] ?? appointment.status}
                            </span>
                          </button>
                        </div>
                      );
                    }
                    const { slot } = entry;
                    const picked = chosen?.starts_at === slot.starts_at;
                    return (
                      <div key={slot.starts_at}>
                        {heading}
                        <Button
                          tabIndex={i === Math.max(0, target) ? 0 : -1}
                          onFocus={() =>
                            setFocused((previous) => ({
                              ...previous,
                              [day.date]: slot.starts_at,
                            }))
                          }
                          variant={picked ? 'primary' : 'secondary'}
                          className={styles.slot}
                          aria-pressed={picked}
                          onClick={() => onChoose(slot)}
                          data-testid={`slot-${slot.starts_at}`}
                        >
                          <span className={styles.slotContent}>
                            <span className={styles.slotTime}>
                              {clockTime(slot.starts_at, zone)}
                            </span>
                            {hosts.size > 1 && <Avatar name={hostName(slot.host_id)} />}
                            <VisuallyHidden>{hostName(slot.host_id)}</VisuallyHidden>
                          </span>
                          {slot.seats_remaining !== undefined && (
                            <span className={styles.slotDetail}>
                              {slot.seats_remaining} seats left
                            </span>
                          )}
                          {slot.resource_id && (
                            <span className={styles.slotDetail}>
                              {account.resources?.[slot.resource_id]?.name}
                            </span>
                          )}
                        </Button>
                      </div>
                    );
                  })}
                </div>
                {!day.slots.length && <p className={styles.dayEmpty}>No openings</p>}
              </li>
            );
          })}
        </ol>
      </div>
      {chosen && (
        <p className={styles.chosen} data-testid="chosen-slot">
          {clockTime(chosen.starts_at, zone)} to {clockTime(chosen.ends_at, zone)},{' '}
          {duration(chosen.duration_minutes)}
          {chosen.host_id
            ? ` with ${account.users[chosen.host_id]?.name ?? chosen.host_id}, ${HOST_REASONS[chosen.host_reason]}`
            : ', no host'}
          {chosen.eligible_staff_ids.length > 1
            ? `. ${chosen.eligible_staff_ids.length} of the team could take it.`
            : ''}
        </p>
      )}
    </div>
  );
}

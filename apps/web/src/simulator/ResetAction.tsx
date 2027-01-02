import { useRef, useState } from 'react';
import { Button, IconMore, Popover, Stack } from '@bloomlab/design-system';

interface Props {
  lab: string;
  busy?: boolean;
  onReset: () => void;
}

export function ResetAction({ lab, busy, onReset }: Props) {
  const anchor = useRef<HTMLButtonElement | null>(null);
  const [confirming, setConfirming] = useState(false);
  function dismiss() {
    anchor.current?.click();
    anchor.current?.focus();
  }
  return (
    <Popover
      label="Account options"
      trigger={(props) => (
        <Button
          {...props}
          ref={(node) => {
            anchor.current = node;
            props.ref(node);
          }}
          onClick={() => {
            setConfirming(false);
            props.onClick();
          }}
          variant="ghost"
          size="sm"
          disabled={busy}
          data-testid={lab + '-reset'}
          aria-label="Reset account"
          title="Start over"
        >
          <IconMore size={18} />
        </Button>
      )}
    >
      <Stack gap={2} style={{ width: 'min(240px,62vw)' }}>
        {confirming ? (
          <>
            <p>Reset the whole training account? This removes changes in its other labs too.</p>
            <Button
              variant="danger"
              disabled={busy}
              data-testid={lab + '-reset-confirm'}
              onClick={() => {
                dismiss();
                onReset();
              }}
            >
              Reset account
            </Button>
            <Button variant="ghost" onClick={dismiss}>
              Keep my work
            </Button>
          </>
        ) : (
          <Button variant="ghost" onClick={() => setConfirming(true)}>
            Start over
          </Button>
        )}
      </Stack>
    </Popover>
  );
}

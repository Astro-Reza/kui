"use client";

import { useState } from "react";
import { Button, Dialog, InlineAlert, Text } from "../../design-system";
import { actionMessage, type Outcome } from "./model";

interface RemoveDialogProps {
  readonly names: readonly string[];
  readonly onConfirm: () => Promise<Outcome>;
  readonly onClose: () => void;
}

const removeCopy = (names: readonly string[]) => {
  const [only] = names;
  if (names.length === 1 && only !== undefined)
    return { title: `Remove ${only}?`, action: "Remove volunteer" };
  return {
    title: `Remove ${String(names.length)} volunteers?`,
    action: `Remove ${String(names.length)} volunteers`,
  };
};

export function RemoveDialog({ names, onConfirm, onClose }: RemoveDialogProps) {
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const copy = removeCopy(names);

  const confirm = async () => {
    setPending(true);
    setFailure(null);
    const outcome = await onConfirm();
    setPending(false);
    if (outcome.ok) onClose();
    else setFailure(actionMessage(outcome.error));
  };

  return (
    <Dialog
      open
      title={copy.title}
      onClose={onClose}
      footer={
        <>
          <Button size="compact" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            size="compact"
            variant="danger"
            disabled={pending}
            onClick={() => {
              void confirm();
            }}
          >
            {copy.action}
          </Button>
        </>
      }
    >
      {failure !== null && <InlineAlert tone="danger" title={failure} />}
      <Text variant="ui-body" tone="secondary">
        They can no longer sign in and leave lists and rankings. Their confirmed points stay in past
        analytics.
      </Text>
    </Dialog>
  );
}
